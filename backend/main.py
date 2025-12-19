from fastapi import Body, Depends, FastAPI, HTTPException
import base64

import torch
from . import schemas
from . import models
from . import database
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
import bcrypt
from datetime import datetime
from sqlalchemy import text
from facenet_pytorch import MTCNN, InceptionResnetV1
import io
from PIL import Image

app = FastAPI()

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

database.Base.metadata.create_all(bind=database.engine)

def base64_to_pil(base64_str: str) -> Image.Image:
    if "," in base64_str:
        base64_str = base64_str.split(",")[1]
    img_data = base64.b64decode(base64_str)
    return Image.open(io.BytesIO(img_data)).convert("RGB")

mtcnn = MTCNN()

resnet = InceptionResnetV1(pretrained='vggface2').eval()

def tensor_to_base64(face_tensor: torch.Tensor) -> str:
    """
    Convert a normalized face tensor (range [-1, 1]) from MTCNN(post_process=True)
    into a base64-encoded PNG image.
    """

    if face_tensor.ndim == 4:
        face_tensor = face_tensor[0]

    face_tensor = (face_tensor + 1) / 2

    face_img = face_tensor.detach().cpu().permute(1, 2, 0).numpy()

    img = Image.fromarray((face_img * 255).astype("uint8"))

    buffered = io.BytesIO()
    img.save(buffered, format="PNG")

    base64_str = base64.b64encode(buffered.getvalue()).decode("utf-8")

    return f"data:image/png;base64,{base64_str}"

@app.post("/api/check-email")
def check_email(request_data: schemas.EmailCheckRequest, db: Session = Depends(database.get_db)):
    try:
        email = request_data.email

        user = db.query(models.User).filter(models.User.email == email).first()

        if user:
            return {
                "available": False,
                "message": "Email sudah terdaftar."
            }

        return {
            "available": True,
            "message": "Email tersedia."
        }
    except Exception as e:
        print(e)
        raise HTTPException(status_code=500, detail="Internal server error")


@app.post("/api/register")
def register(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    try:
        hashed_password = bcrypt.hashpw(user.password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

        with db.begin():
            new_user = models.User(
                name=user.name,
                email=user.email,
                password=hashed_password
            )
            db.add(new_user)
            db.flush()

            for image in user.images:
                pil_image = base64_to_pil(image)
                face_tensor = mtcnn(pil_image)
                with torch.no_grad():
                    desc = resnet(face_tensor.unsqueeze(0)).squeeze(0).cpu().numpy().tolist()

                new_desc = models.Descriptor(user_id=new_user.id, descriptor=desc)
                db.add(new_desc)

        db.commit()
        return {"id": new_user.id, "name": new_user.name, "email": new_user.email}
    except Exception as e:
        db.rollback()
        print(e)
        raise HTTPException(status_code=500, detail="Internal server error")


@app.post("/api/best-match")
def best_match(image_data: schemas.MatchImage, db: Session = Depends(database.get_db)):
    try:
        image_to_match = base64_to_pil(image_data.image)
        face_tensor = mtcnn(image_to_match)
        if face_tensor is None:
            return {"result": None, "time": datetime.now(), "message": "No match found"}
        
        if face_tensor is not None:
            base64_image = tensor_to_base64(face_tensor)

        with torch.no_grad():
            descriptor_vector = resnet(face_tensor.unsqueeze(0)).squeeze(0).cpu().numpy().tolist()

        query = text("""
            SELECT u.name, u.email, u."last_attendance_time", d."user_id",
                   d.descriptor <-> (:descriptor_vector)::vector AS distance
            FROM "descriptor" d
            JOIN "user" u ON u.id = d."user_id"
            WHERE d.descriptor <-> (:descriptor_vector)::vector < 1.0
            ORDER BY distance ASC
            LIMIT 1;
        """)

        result = db.execute(query, {"descriptor_vector": descriptor_vector}).fetchone()

        if not result:
            return {"result": None, "time": datetime.now(), "message": "No match found"}

        return {
            "result": dict(result._mapping),
            "time": datetime.now(),
            "crop_img": base64_image
        }

    except Exception as e:
        print(e)
        raise HTTPException(status_code=500, detail="Internal server error")


@app.patch("/api/mark-attendance")
def mark_attendance(payload: schemas.UserIdRequest, db: Session = Depends(database.get_db)):
    print("test0")
    try:
        print("test1")
        user = db.query(models.User).filter(models.User.id == payload.userId).first()
        print("test2")

        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        print("test3")

        user.last_attendance_time = datetime.now()
        db.commit()
        db.refresh(user)
        print("test4")

        return {"result": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "last_attendance_time": user.last_attendance_time
        }}

    except Exception as e:
        print(e)
        raise HTTPException(status_code=500, detail="Internal server error")
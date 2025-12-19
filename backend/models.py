from sqlalchemy import Column, DateTime, Integer, String, ForeignKey
from . import database
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import Vector

class User(database.Base):
    __tablename__ = "user"

    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String, unique=True, nullable=False)
    name = Column(String, nullable=False)
    password = Column(String, nullable=False)
    last_attendance_time = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    descriptors = relationship("Descriptor", back_populates="user", cascade="all, delete")

class Descriptor(database.Base):
    __tablename__ = "descriptor"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="CASCADE"))
    descriptor = Column(Vector(512))

    user = relationship("User", back_populates="descriptors")
export type MatchResultType = {
  result: {
    name: string;
    email: string;
    last_attendance_time?: Date;
    user_id: number;
    distance: number;
  };
  time: Date;
  crop_img: string;
};

export type MatchResultStateType = {
  result: {
    name: string;
    email: string;
    last_attendance_time?: Date;
    user_id: number;
    distance: number;
  };
  time: Date;
  crop_img: string;
  status: "new" | "marked" | "noMatch";
};

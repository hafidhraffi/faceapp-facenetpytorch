export type CheckEmailType = {
  available: boolean;
  message: string;
};

export type RegisterFormType = {
  name: string;
  email: string;
  password: string;
};

export type RegisterPayloadType = {
  name: string;
  email: string;
  password: string;
  images: string[];
};

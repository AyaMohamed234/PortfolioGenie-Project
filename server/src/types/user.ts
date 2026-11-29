export interface IUser {
  id: string;
  email: string;
  name: string;
  githubUsername?: string;
  createdAt: Date;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
    githubUsername?: string;
  };
  token: string;
}

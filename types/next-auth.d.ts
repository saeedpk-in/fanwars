import "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    favoriteTeam: string;
    state: string;
    role: string;
  }

  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      favoriteTeam: string;
      state: string;
      role: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    favoriteTeam: string;
    state: string;
    role: string;
  }
}

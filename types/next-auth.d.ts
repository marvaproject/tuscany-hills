declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      role: string;
      marketingId: number | null;
    };
  }

  interface User {
    role: string;
    marketingId: number | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: string;
    marketingId: number | null;
  }
}

export {};

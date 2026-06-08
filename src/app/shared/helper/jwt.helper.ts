export interface ITokenPayload {
  exp: number;
  id: number;
}

export const decodeToken = (token: string): ITokenPayload => {
  const base64 = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/');
  return JSON.parse(atob(base64)) as ITokenPayload;
};

export const isTokenExpired = (token: string, bufferSeconds = 30): boolean => {
  const { exp } = decodeToken(token);
  return Date.now() / 1000 >= exp - bufferSeconds;
};

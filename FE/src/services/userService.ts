export interface UserInfo {
  id: string;
  name: string;
  phoneNumber: string;
}

export const fetchUserInfo = async (): Promise<UserInfo> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ id: "user_1", name: "김토스", phoneNumber: "010-1234-5678" });
    }, 500);
  });
};

import { UserPrivateLayout, UserPublicLayout } from "../../layouts";
import publicRoutes from "./public.route";
import privateRoutes from "./private.route";

export const userRoutes = (t) => {
  return [
    {
      element: <UserPublicLayout />,
      children: [...publicRoutes(t)],
    },
    {
      element: <UserPrivateLayout />,
      children: [...privateRoutes(t)],
    },
  ];
};

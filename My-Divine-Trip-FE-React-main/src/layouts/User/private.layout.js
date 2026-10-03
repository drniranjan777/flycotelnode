/*eslint-disable*/
import React from "react";
import { Outlet } from "react-router-dom";

function UserPrivateLayout() {
  return (
    // <AppLayout setRedirectPath={setRedirectPath}>
    <Outlet />
    // </AppLayout>
  );
}
export default UserPrivateLayout;

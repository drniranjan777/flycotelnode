import React from "react";
import { Outlet } from "react-router-dom";
// import AppLayout from "../Auth/index.layout";

function UserPublicLayout() {
  return (
    // <AppLayout>
    <Outlet />
    //  </AppLayout>
  );
}

export default UserPublicLayout;

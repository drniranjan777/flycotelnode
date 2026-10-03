import React, { useState } from "react";
import Account from "./Account";
import { CommanHeader } from "../../components";

export default function Index() {
  const [tabName, setTabName] = useState();
  return (
    <>
      <CommanHeader setTabKey={setTabName} />
      <div className="mt-3">
        <Account />
      </div>
    </>
  );
}

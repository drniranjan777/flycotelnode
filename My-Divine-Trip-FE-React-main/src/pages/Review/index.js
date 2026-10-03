import React, { useEffect } from "react";
import Review from "./Review";
import { logger } from "../../utils";
import { getContactDetailsService } from "../../Services/index.services";

export default function Index() {
  return (
    <>
      <Review />
    </>
  );
}

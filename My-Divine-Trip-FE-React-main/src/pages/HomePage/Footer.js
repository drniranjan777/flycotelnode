import React, { useEffect, useState } from "react";
// import "../../../styles/css/Common/Footer.css";
import { FaLinkedinIn } from "react-icons/fa";
import { FaFacebookMessenger } from "react-icons/fa";
import { FaTwitter } from "react-icons/fa";
import { Input as TextInput } from "../../components";
import { logger, modalNotification } from "../../utils";
import { subscribeService } from "../../Services/index.services";
import { useSelector } from "react-redux";
import {
  getCategoryData,
  getCityData,
} from "../../redux/AuthSlice/index.slice";

export default function Footer() {
  const categoryDatas = useSelector(getCategoryData);
  const cityDatas = useSelector(getCityData);
  const [footerData, setFooterData] = useState();
  const [cityData, setCityData] = useState([]);
  const [state, setState] = useState("");
  const onSubscribe = async () => {
    try {
      let payload = {
        email: state,
      };
      const res = await subscribeService(payload);
      console.log("res", res);
      if (res?.status === 201) {
        modalNotification({
          type: "success",
          message: "subscribe Successfully",
        });
        setState("");
      } else {
        modalNotification({
          type: "error",
          message: "error",
        });
      }
    } catch (error) {
      modalNotification({
        type: "error",
        message: "error",
      });
      logger(error);
    }
  };

  useEffect(() => {
    if (categoryDatas?.data?.length > 0) {
      setFooterData(
        categoryDatas.data?.length > 5
          ? categoryDatas?.data?.slice(0, 5)
          : categoryDatas?.data
      );
    } else {
      setFooterData([]);
    }
    if (cityDatas?.rows?.length > 0) {
      setCityData(
        cityDatas?.rows?.length > 5
          ? cityDatas?.rows?.slice(0, 5)
          : cityDatas?.rows
      );
    } else {
      setCityData([]);
    }
  }, [categoryDatas, cityDatas]);

  return (
    <>
      <section className="ftr_section">
        <div className="container">
          <div className="pt-4 footer">
            <div className="row">
              <div className="col-md-3 text-center text-md-start">
                <div>
                  <img
                    className="img-fluid"
                    src="MyDivineTrip_Logofooter.png"
                    alt=""
                  />
                </div>
                <p className="mt-3">
                  My Divine Trip <br /> We Help In Divine Darshan.
                </p>

                <div className="d-flex mt-2 justify-content-md-start justify-content-center gap-3 mb-3">
                  <span className="f_icn">
                    <FaLinkedinIn />
                  </span>
                  <span className="f_icn">
                    <FaFacebookMessenger />
                  </span>
                  <span className="f_icn">
                    <FaTwitter />
                  </span>
                </div>
              </div>
              {cityData?.length > 0 && (
                <div className="col-6 col-md-3 text-center text-md-start">
                  <h5 className="mb-3">Popular Destinations</h5>
                  <div>
                    {cityData?.map((item) => (
                      <p>{item?.name}</p>
                    ))}
                    {/* <p>Banaglore</p>
                    <p>Hyderabad</p>
                    <p>Tirupati</p>
                    <p>Mumabi</p> */}
                  </div>
                </div>
              )}
              {footerData?.length > 0 && (
                <div className="col-6 col-md-3 text-center text-md-start">
                  <h5 className="mb-3">Popular Themes</h5>
                  <div>
                    {footerData?.map((item) => (
                      <p>{item?.name}</p>
                    ))}
                  </div>
                </div>
              )}
              <div className="col-md-3 text-center text-md-start">
                <h5 className="mb-3">Join Our Newsletter</h5>
                <div className="ftr_btn">
                  <TextInput
                    type="text"
                    placeholder="Your email address"
                    className="ftr_fld"
                    onChange={(e) => setState(e.target.value)}
                    value={state}
                  />
                  <button className="" onClick={() => onSubscribe()}>
                    Subscribe
                  </button>
                </div>
                <p className="mt-3">
                  Weekly updates on our tour packages.
                </p>
              </div>
            </div>
          </div>
          <div className="text-dark text-center mt-4 cpy_right">
            Copyright {new Date().getFullYear()} @MyDivineTrip. All Rights Reserved.{" "}
            <a className="ftr_credit" href="/photo-credits.html">
              Photo credits
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

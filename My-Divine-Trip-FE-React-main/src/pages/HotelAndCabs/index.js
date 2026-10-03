import React, { useEffect, useState } from "react";
import { BiSolidShoppingBags } from "react-icons/bi";
import { CgProfile } from "react-icons/cg";
import { IoIosSpeedometer } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import userRouteMap from "../../routeControl/userRouteMap";
import { Radio, Rate, Spin } from "antd";
import { checkURL, checkValidData, firstLetterCaps } from "../../utils";
import { getRoomAllocationDetails } from "../../Services/index.services";
import { formatToINR } from "../../utils";
// import index from "../FlightListingReturn";

const CAB_TYPE_LABELS = { sedan: "Sedan", suv: "SUV", tempo: "Tempo Traveller" };
const cabTypeLabel = (type) =>
  CAB_TYPE_LABELS[String(type || "").toLowerCase()] || "Car";

const ratingLabel = (rating) => {
  const value = Number(rating) || 0;
  if (value >= 5) return "Exceptional";
  if (value >= 4) return "Very Good";
  if (value >= 3) return "Good";
  return "Pleasant";
};

export default function HotelAndCab({
  cabData,
  footer = true,
  detialsPage = false,
  hotelLoader,
  hotelData,
  setHotalArr,
  selecthotelsArr,
  setSelectCabs,
  selectCabs,
  PackageCategoryData,
  initialHotels,
  setInitialHotels
}) {
  const navigate = useNavigate();

  const onHandleClick = () => {
    navigate(userRouteMap.BOOKING_REVIEW.path);
  };
  const [selectHotel, setSelectHotel] = useState([]);

  // const[initialHotels,setInitialHotels] = useState([])

  // console.log("selectHotel", selectHotel);

   const [counts, setCounts] = useState({
    adult: 0,
    child: 0,
    infants: 0,
  });



  useEffect(() => {
    let res = selecthotelsArr?.map((item) => item?.hotelID);
    setSelectHotel(res);
  }, [selecthotelsArr]);



  useEffect(() => {
    if (hotelData?.length) {

      hotelData?.map((item) => {
        // setHotalArr(
        //   item?.cityData?.id,
        //   item?.hotelDetails[0]?.id,
        //   item?.hotelDetails[0]
        // ); 

        setInitialHotels((prev) => 
          [...prev,{cityId:item?.cityData?.id,hotelId:item?.hotelDetails[0]?.id,hotelDetails:item?.hotelDetails[0]}]
        )
      });
      
    }
  }, [hotelData])


  // useEffect(() => {
  //   console.log(initialHotels,'initial')
  // },[initialHotels])



//get numbers of days from here
 const getDays = (item) => {
  const night = Number(item?.night) || 0;
  const day = Number(item?.day) || 0;

  if (night === 0 && day === 0) return "";

  const nightPart = night > 0 ? `${night}N` : "";
  const dayPart = day > 0 ? `${day}D` : "";

  return night > 0 && day > 0
    ? `${nightPart}/${dayPart}`
    : `${nightPart}${dayPart}`;
};



const getNumberOfNightsAndDays = (id) => {
  const item = PackageCategoryData?.cities?.find((value) => value?.cityId?.id === id);
  console.log(item,'item')
  return getDays(item)
};


// get numbers of nights only
 const getNights = (item) => {
  const night = Number(item?.night) || 0;
 
  // console.log(night,'nights')
  return night
};

const getNumberOfNights = (id) => {
  const item = PackageCategoryData?.cities?.find((value) => value?.cityId?.id === id);
  console.log(item,'item')
  return getNights(item)
};


 const [roomAllocations, setRoomAllocations] = useState({});

  // Extra cost of a hotel over the included (first) hotel in the same city.
  const getUpgradeCost = (cityGroup, hotelId) => {
    const includedId = cityGroup?.hotelDetails?.[0]?.id;
    const cost = (id) =>
      Number(roomAllocations[id]?.allocationDetails?.totalCost) || 0;
    return Math.max(0, cost(hotelId) - cost(includedId));
  };


  // useEffect(() => {
  //   console.log(roomAllocations,'allocations')
  // },[roomAllocations])
  
  // Function to calculate and fetch hotel prices
  const calculateHotelPrice = async (hotelId,nights) => {
    const searchParams = new URLSearchParams(window.location.search);
    const adultCount = parseInt(searchParams.get('adult')) || 0;
    const childCount = parseInt(searchParams.get('child')) || 0;
    const infantsCount = parseInt(searchParams.get('infants')) || 0;

    const payload = {
      hotelId: hotelId,
      adult: adultCount,
      child: childCount,
      infant: infantsCount,
      days: nights // Using the night count from package data
    };

    try {
      const response = await getRoomAllocationDetails(payload);
      if(response && response.data) {
        setRoomAllocations(prev => ({
          ...prev,
          [hotelId]: response.data.allocation
        }));
      }
    } catch (error) {
      console.error("Error fetching room allocation:", error);
    }
  };

  // useEffect(() => {
  //   console.log(cabData,'cab data')
  // },[cabData])

  

  // Update this effect to calculate prices when hotelData changes
  useEffect(() => {
  if (hotelData?.length) {
    hotelData.forEach((item) => {
      const cityId = item?.cityData?.id;
      const nights = getNumberOfNights(cityId); // Get night count for this city

      // Loop over each hotel in this city's hotelDetails
      item?.hotelDetails?.forEach((hotel) => {
        const hotelId = hotel?.id;
        console.log(hotelId,nights,'hotel--')
        calculateHotelPrice(hotelId,nights);
      });

    });
  }
}, [hotelData]);


  return (
    <>
      <div className="container">
        <div className="row">
          {hotelLoader ? (
            <div className="d-flex justify-content-center mt-5 mb-5">
              <Spin />
            </div>
          ) : (
            hotelData?.length > 0 &&
            hotelData?.map((elm,index) => (
              <div className="hotel_cab col-12">
                <div class={`head mt-3 mb-3 `}>
                  {console.log(elm,'pkg')}
                  {/* {detialsPage ? (
                  <h5 className="mt-3 font-sb packageDetails_title">
                    Hotels In Munnar (1N)
                  </h5>
                ) : (
                  <>
                    {" "} */}
                  <h5 className="mt-3 font-sb packageDetails_title">
                    {/* Hotels In Munnar (1N) */}
                    {checkValidData(elm?.cityData?.name)}
                    ({getNumberOfNightsAndDays(elm?.cityData?.id)})
                  </h5>
             
                     <h5 className="mainHeading">Select Your Hotel</h5>
               
                  {/* <div className="headingContent">
                    You Can Select Your Desired Hotel From List Below
                  </div> */}
                  {/* </>
                )} */}
                </div>
                {/* <Radio.Group> */}
                {/* <Radio.Group
                  // defaultValue={hotelData[0]?.id || selectHotel}
                  value={selectHotel}
                  className="w-100 "
                  onChange={(e) =>
                    setHotalArr(elm?.cityData?.id, e?.target?.value)
                  }
                > */}
                {/* <div className="row"> */}
                <Radio.Group
                  defaultValue={elm?.hotelDetails[0]?.id}
                  className="row"
                  onChange={(e) => {
                    console.log(e.target.value)
                    const chosen = roomAllocations[e.target.value];
                    setHotalArr(
                      elm?.cityData?.id,
                      e?.target?.value,
                      elm?.hotelDetails.find(
                        (item) => item?.id === e?.target?.value
                      ),
                      chosen && {
                        ...chosen,
                        // The first (cheapest) hotel is included in the package price.
                        upgradeCost: getUpgradeCost(elm, e.target.value),
                      }
                    )
                  }}


                  // onChange={(e) => {
                  //   handleHotelSelection(elm?.cityData?.id, e.target.value)
                  //   console.log(e.target.value,'radaioooooo')
                  // }}
                >
                  {elm?.hotelDetails?.map((item, index) => (
                    <div className="col-lg-4 mb-4 ">
                      <div
                        className={`hc_card ${
                          selectHotel === item?.id ? "active" : ""
                        }`}
                      >
                        {/* <div className="offr bg-warning">
                          Breakfast included
                        </div> */}
                        {console.log("default_checked", [
                          elm?.hotelDetails[0]?.id,
                          item?.id,
                        ])}
                        <Radio
                          // checked={getCheckedHotel(item?.id) === item?.id}
                          // defaultChecked={elm?.hotelDetails[0]?.id}
                          value={item?.id}
                          // onChange={(e) => {
                          //   console.log(e.target.value,'eee')
                          // }}
                        ></Radio>
                        <img
                          className="img-fluid"
                          src={
                            checkURL(item?.images)
                              ? item?.images
                              : "assets/images/noProducts.jpg"
                          }
                          alt=""
                        />
                        <div className="content mt-2 p-2">
                          <div className="mb-2 cardHeading d-flex align-items-center justify-content-between">
                            <p className="w-100">{item?.name}</p>
                            <div className="your-review w-100">
                              <Rate allowHalf value={item?.rating} disabled />
                            </div>
                          </div>
                          <p className="subContent mb-0">
                            {firstLetterCaps(item?.roomType)}
                          </p>

                          <div>
                            {roomAllocations && <span className="exceptional">Allocated Rooms : {roomAllocations[item?.id]?.allocationDetails?.allocatedRooms.length}</span>}
                            {/* {console.log(roomAllocations[item?.id]?.allocationDetails,'room test')} */}
                          </div>

                          <div>
                            {
                             roomAllocations[item?.id]?.allocationDetails?.allocatedRooms?.map((item,index) => (
                               <div>
                                 <span className="exceptional">Room Number : {index+1}</span>,
                                 <span className="exceptional">Maximun Numbers : {item?.room?.max_persons_per_room}</span>
                               </div>
                             )) 
                            }
                          </div>

                          <div className="d-flex">
                             <span className="exceptional">Includes:</span>
                             <span className="d-flex gap-1" style={{ marginTop: '3px' }}>
                                {item?.included?.map((value, index) => (
                                  <p key={index} className="mb-0">
                                    {value.name}
                                    {index < item.included.length - 1 && ","}
                                  </p>
                                ))}
                              </span>
                          </div>

                          <div className="d-flex">
                             <span className="exceptional">Location:</span>
                             <span className="d-flex gap-1" style={{marginTop:'3px'}}>{item.address}</span>
                          </div>
                          <div className="d-flex align-items-center justify-content-between">
                            <div className="d-flex align-items-center gap-2">
                              {/* <div class="your-review">
                     <input type="radio" name="your-review" id="rating-5" checked/>
                     <label for="rating-5"></label>
                     <input type="radio" name="your-review" id="rating-4" checked/>
                     <label for="rating-4"></label>
                     <input type="radio" name="your-review" id="rating-3" checked/>
                     <label for="rating-3"></label>
                     <input type="radio" name="your-review" id="rating-2" checked/>
                     <label for="rating-2"></label>
                     <input type="radio" name="your-review" id="rating-1" checked/>
                     <label for="rating-1"></label>
                   </div> */}
                              <div className="exceptional">
                                {ratingLabel(item?.trip_advisor_rating || item?.rating)}
                              </div>
                              <p className="m-0 subContent">
                                {item?.trip_advisor_reviews ||
                                  `${checkValidData(item?.rating)} reviews`}
                              </p>
                            </div>
                            {index !== 0 && (
                              <div>
                                
                                <h6 className="priceHotel fs-22">
                                  + {/* {parseFloat(hotelData[0]?.price) + */}
                                  {/* {parseFloat(item?.price) -
                                    parseFloat(elm.hotelDetails[0]?.price)} */}
                                    {formatToINR(getUpgradeCost(elm, item?.id))}
                                     {/* {item?.id} */}
                                  /-
                                </h6>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </Radio.Group>
                {/* </div> */}
                {/* </Radio.Group> */}
                {/* </Radio.Group> */}
              </div>
            ))
          )}

          {cabData?.length > 0 && (
            <div className="hotel_cab col-12">
              {detialsPage ? (
                <h5 className="mt-3 font-sb packageDetails_title">
                  Select Your Cab
                </h5>
              ) : (
                <>
                  {" "}
                  <div class="head mt-3 mb-3">
                    <h5 className="mainHeading mt-3 font-sb packageDetails_title">
                      Select Your Cab
                    </h5>
                    <div className="headingContent">
                      You Can Select Your Desired Cab From List Below
                    </div>
                  </div>
                </>
              )}
              <Radio.Group
                defaultValue={cabData[0]?.id}
                className="w-100"
                onChange={(e) =>
                  setSelectCabs({
                    ...selectCabs,
                    id: e?.target?.value,
                    data: cabData?.find(
                      (item) => item?.id === e?.target?.value
                    ),
                  })
                }
              >
                <div className="row">
                  {cabData?.map((item, index) => (
                    <div className="col-md-4 mb-4" key={index}>
                      <div className="hc_card">
                        <div className="offr bg-warning">Best For trip</div>
                        <Radio
                          value={item?.id}
                          onChange={() =>
                            setSelectCabs({
                              ...selectCabs,
                              id: item?.id,
                              data: item,
                            })
                          }
                        ></Radio>
                        <img
                          className="img-fluid"
                          src={item?.image}
                          alt="car"
                        />
                        <div
                          className={`content  py-3 p-2 mt-1 ${
                            selectCabs?.id === item?.id ? "active" : ""
                          }`}
                        >
                          <div className="d-flex align-items-center justify-content-between">
                            <div className="d-flex">
                              <span className=" cabSubContent">
                                {cabTypeLabel(item?.type)}
                              </span>{" "}
                              <span class="dot   mt-2"></span>
                              <span className="cabSubContent m-0 mx-2 ms-3">
                                AC
                              </span>
                              <span class="dot   m-0 mx-2 mt-2"></span>
                              <span className="m-0 cabSubContent">
                                {item?.seats} Seats
                              </span>
                            </div>
                            {/* <div>
                              <h6 className="priceHotel fs-22">₹10,980/-</h6>
                            </div> */}
                            {index !== 0 && (
                              <div>
                                <h6 className="priceHotel fs-22">
                                  +{" "}
                                  {formatToINR(
                                    parseFloat(item?.price) -
                                      parseFloat(cabData[0]?.price)
                                  )}
                                  /day
                                </h6>
                              </div>
                            )}
                          </div>
                          <div className="d-flex align-items-baseline mt-2">
                            <h6 className="m-0 fs-18">
                              {firstLetterCaps(item?.name)}
                            </h6>
                            <p className="mx-2"></p>
                          </div>
                          <div className="d-flex align-items-center fs-small">
                            <div className="fs-14">
                              <span>
                                <CgProfile />
                              </span>
                              <span className="ms-2 fs-14">{item?.seats}</span>
                            </div>
                            <div className="mx-2 fs-14">
                              <span>
                                <BiSolidShoppingBags />
                              </span>
                              <span className="ms-2 fs-14">1</span>
                            </div>
                            <div className="mx-2 fs-14">
                              <span>
                                <IoIosSpeedometer />
                              </span>
                              <span className="ms-2 fs-14">
                                <b>Driver, fuel &amp; tolls included</b>
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {/* <div className="col-md-4 mb-4">
                    <div className="hc_card">
                      <div className="offr bg-warning">Best For trip</div>
                      <Radio value={2}></Radio>
                      <img
                        className="img-fluid"
                        src="assets/images/HotelAndCab/5.png"
                        alt=""
                      />
                      <div className="content  py-3 p-2 ">
                        <div className="d-flex align-items-center justify-content-between">
                          <div className="d-flex">
                            <span className=" cabSubContent">Hatchback</span>{" "}
                            <span class="dot   mt-2"></span>
                            <span className="cabSubContent m-0 mx-2 ms-3">
                              AC
                            </span>
                            <span class="dot   m-0 mx-2 mt-2"></span>
                            <span className="m-0 cabSubContent">4 Seats</span>
                          </div>
                          <div>
                            <h6 className="priceHotel fs-22">+2000/-</h6>
                          </div>
                        </div>
                        <div className="d-flex align-items-baseline">
                          <h6 className="m-0 fs-18">Hyundai Verna</h6>
                          <p className="mx-2">or similar</p>
                        </div>
                        <div className="d-flex align-items-center fs-small">
                          <div>
                            <span>
                              <CgProfile />
                            </span>
                            <span className="ms-2 fs-14">4</span>
                          </div>
                          <div className="mx-2 fs-14">
                            <span>
                              <BiSolidShoppingBags />
                            </span>
                            <span className="ms-2 fs-14">1</span>
                          </div>
                          <div className="mx-2 fs-14">
                            <span>
                              <IoIosSpeedometer />
                            </span>
                            <span className="ms-2 fs-14">
                              <b>₹18.2/km after 148 kms</b>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div> */}
                </div>
              </Radio.Group>
            </div>
          )}



          {footer && (
            <div className="hotel_cab col-12">
              <div class="head mt-3 mb-3">
                <h5 className="mainHeading">Select Your Seat</h5>
                <div className="headingContent">
                  You Can Select Seat of Your Choice from Below Option
                </div>

                <div className="my-5">
                  <img
                    src="/assets/images/select-seat-img.png"
                    className="img-fluid"
                    alt="select-seat-img"
                  />
                </div>

                <div className="d-flex justify-content-center align-items-center gap-3">
                  <div className="">
                    <button onClick={onHandleClick} className=" btn_uni2">
                      Skip This Option
                    </button>
                  </div>

                  <div className="">
                    <button className=" saveBtn " onClick={onHandleClick}>
                      Save & Continue{" "}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

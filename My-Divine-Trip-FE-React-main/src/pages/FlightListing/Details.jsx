import React from 'react'
import { CiStopwatch } from "react-icons/ci";
import { MdOutlineAirlineSeatReclineExtra } from "react-icons/md";

export default function Details() {
    return (
        <>
            <section className='m-0 p-2'>
                <div>
                    <div className='head_dtl'>
                        <span>Bangalore → Tirupati</span>
                        <small className='text-secondry ms-2'>Wed, 6 Mar</small>
                    </div>

                    <div className='row'>
                        <div className="col-lg-2">
                            <div>
                                <img src="assets/images/airindiaX.svg.png" alt="" />
                            </div>
                            <small className='d-block'>Air India</small>
                            <small className='text-secondry'>AI-516 Economy</small>
                        </div>
                        <div className="col-lg-7 mt-3 mt-lg-0">
                            <div className='row'>
                                <div className="col-5 p-0 text-md-center">
                                    <div>
                                        <small className='fs-5 responsive_font'>BLR <b className='fs-5 responsive_font text-dark'>07:25</b></small>

                                        <small className='d-block responsive_font'>Wed, 6 Mar 2024</small>

                                        <div className='flightListing_div'>
                                            <small className='text-secondry'>Kempegowda International Airport,Terminal2</small>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-2 p-0">
                                    <div className='text-center'>
                                        <span className='fs-5'><CiStopwatch /></span>
                                        <div className='font-14'>1h 20m</div>
                                    </div>
                                </div>
                                <div className="col-5 p-0 text-md-center">
                                    <div className='text-end'>
                                        <small className='responsive_font fs-5'>HYD<b className='responsive_font fs-5 text-dark ms-1'>08:45</b></small>

                                        <small className='d-block responsive_font'>Wed, 6 Mar 2024</small>

                                        <div className='flightListing_div'>
                                            <small className='text-secondry'>Kempegowda International Airport,Terminal2</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-3 mt-3 mt-lg-0">
                            <div className='d-flex justify-content-between'>
                                <span className='text-secondry font-14'>Check-in baggage</span>
                                <span className='font-14'>20kg / adult</span>
                            </div>

                            <div className='d-flex justify-content-between mt-2'>
                                <span className='text-secondry font-14'>Cabin baggage</span>
                                <span className='font-14'>7kg / adult</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className='divider my-2'>
                    <div className='long_layover px-5'>
                        <span><MdOutlineAirlineSeatReclineExtra /></span>
                        <span className='ms-1'><small>Long layover 4h</small></span>
                    </div>
                </div>

                <div>
                    <div className='row'>
                        <div className="col-lg-2">
                            <div>
                                <img src="assets/images/airindiaX.svg.png" alt="" />
                            </div>
                            <small className='d-block'>Air India</small>
                            <small className='text-secondry'>AI-516 Economy</small>
                        </div>
                        <div className="col-lg-7 mt-3 mt-lg-0">
                            <div className='row'>
                                <div className="col-5 p-0 text-md-center">
                                    <div>
                                        <small className='responsive_font fs-5'>BLR <b className='fs-5 responsive_font text-dark'>07:25</b></small>

                                        <small className='d-block responsive_font'>Wed, 6 Mar 2024</small>

                                        <div className='flightListing_div'>
                                            <small className='text-secondry'>Kempegowda International Airport,Terminal2</small>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-2 p-0">
                                    <div className='text-center'>
                                        <span className='fs-5'><CiStopwatch /></span>
                                        <div className='font-14'>1h 20m</div>
                                    </div>
                                </div>
                                <div className="col-5 p-0 text-md-center">
                                    <div className='text-end'>
                                        <small className='responsive_font fs-5'>HYD<b className='responsive_font fs-5 text-dark ms-1'>08:45</b></small>

                                        <small className='d-block responsive_font'>Wed, 6 Mar 2024</small>

                                        <div className='flightListing_div'>
                                            <small className='text-secondry'>Kempegowda International Airport,Terminal2</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-3 mt-3 mt-lg-0">
                            <div className='d-flex justify-content-between'>
                                <span className='text-secondry font-14'>Check-in baggage</span>
                                <span className='font-14'>20kg / adult</span>
                            </div>

                            <div className='d-flex justify-content-between mt-2'>
                                <span className='text-secondry font-14'>Cabin baggage</span>
                                <span className='font-14'>7kg / adult</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

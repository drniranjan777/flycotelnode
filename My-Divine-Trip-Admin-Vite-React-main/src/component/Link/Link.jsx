import React from 'react'
import { FaCar, FaCity, FaHotel, FaUserPlus } from "react-icons/fa";
import { TbCategoryFilled } from "react-icons/tb";
import { MdBookmarkAdded, MdOutlineLocalAirport } from "react-icons/md";
import { PiPackageFill } from "react-icons/pi";
import * as style from "./Link.module.css";
import { Link } from 'react-router-dom';

export default function Links({ toggleDrawer }) {
    return (
        <div className={style.linkHeader}>
            <Link onClick={() => toggleDrawer(false)} to='/cab' className={style.linkChildDiv}>
                <FaCar className={style.linkIcon} />
                <p className={style.linkText}>Cab</p>
            </Link>
            <Link onClick={() => toggleDrawer(false)} to='/category' className={style.linkChildDiv}>
                <TbCategoryFilled className={style.linkIcon} />
                <p className={style.linkText}>Category</p>
            </Link>
            <Link onClick={() => toggleDrawer(false)} to='/city' className={style.linkChildDiv}>
                <FaCity className={style.linkIcon} />
                <p className={style.linkText}>City</p>
            </Link>
            <Link onClick={() => toggleDrawer(false)} to='/airport' className={style.linkChildDiv}>
                <MdOutlineLocalAirport className={style.linkIcon} />
                <p className={style.linkText}>Airport</p>
            </Link>
            <Link onClick={() => toggleDrawer(false)} to='/hotel' className={style.linkChildDiv}>
                <FaHotel className={style.linkIcon} />
                <p className={style.linkText}>Hotel</p>
            </Link>
            <Link onClick={() => toggleDrawer(false)} to='/indculde' className={style.linkChildDiv}>
                <MdBookmarkAdded className={style.linkIcon} />
                <p className={style.linkText}>Indculde</p>
            </Link>
            <Link onClick={() => toggleDrawer(false)} to='/package' className={style.linkChildDiv}>
                <PiPackageFill className={style.linkIcon} />
                <p className={style.linkText}>Package</p>
            </Link>
            <Link onClick={() => toggleDrawer(false)} to='/user' className={style.linkChildDiv}>
                <FaUserPlus className={style.linkIcon} />
                <p className={style.linkText}>User</p>
            </Link>
           
        </div>
    )
}

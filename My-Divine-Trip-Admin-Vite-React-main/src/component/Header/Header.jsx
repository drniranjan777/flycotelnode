import React from 'react'
import * as style from "./Header.module.css"
import { GiHamburgerMenu } from "react-icons/gi";
import { FaUser } from "react-icons/fa";
import { IoIosNotifications } from "react-icons/io";
import Drawer from '@mui/material/Drawer';
import Links from "../Link/Link";
import { Button } from '@mui/material';

export default function Header() {

  const [open, setOpen] = React.useState(false);
  const toggleDrawer = (newOpen) => () => {
    setOpen(newOpen);
  };



  return (
    <div className={style.headerDiv} >

      <div className={style.container}>

        <Button sx={{margin:"0px",padding:"0px",minWidth:"0px"}} onClick={toggleDrawer(true)}  className={style.dividingDiv_1}>
          <GiHamburgerMenu className={style.icon} />
        </Button>

        <div className={style.dividingDiv_2}>
          <IoIosNotifications className={style.icon} />
          <FaUser className={style.icon} />
        </div>

      </div>

      <Drawer open={open} onClose={toggleDrawer(false)}>
       <Links toggleDrawer={toggleDrawer()}/>
      </Drawer>

    </div>
  )
}

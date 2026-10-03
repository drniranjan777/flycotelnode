import React from "react";
import { Radio } from 'antd';

function RadioBtn({ children, ...rest }) {
    return (
        <>
            <Radio>
                {children}
            </Radio>
        </>
    );
}

export default RadioBtn;
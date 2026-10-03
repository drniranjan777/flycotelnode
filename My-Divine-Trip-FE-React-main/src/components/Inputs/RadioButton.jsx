import React from 'react'
import { Form } from 'react-bootstrap'

export default function RadioButton(props) {

    const { type } = props

    return (
        <>
            <Form.Check
                type={type}
            />
        </>
    )
}

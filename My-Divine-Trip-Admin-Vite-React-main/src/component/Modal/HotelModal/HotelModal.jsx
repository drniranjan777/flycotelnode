import React, { useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Button } from '@mui/material';
import { IoAddSharp } from "react-icons/io5";
import * as style from './HotelModal.module.css';
import axiosInstance from '../../../axios/axios';
import { toast } from "react-toastify";
import { Modal } from 'react-responsive-modal';
import Autocomplete from '@mui/material/Autocomplete';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import Checkbox from '@mui/material/Checkbox';

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;

// Validation schema using Yup
const validationSchema = Yup.object().shape({
    name: Yup.string().required('Name is required'),
    address: Yup.string().required('Address is required'),
    trip_advisor_reviews: Yup.string().required('Trip advisor reviews are required'),
    roomType: Yup.string().required('Room Type is required'),
    starts: Yup.number().typeError('Starts must be a number').required('Starts is required'),
    trip_advisor: Yup.number().typeError('Trip advisor must be a number').required('Trip advisor is required'),
    cityId: Yup.number().typeError('City must be a number').required('City is required'),
    rating: Yup.number().typeError('Rating must be a number').required('Rating is required'),
});

const HotelModal = ({ onSuccess, cityData, indculdeData }) => {
    const [open, setOpen] = useState(false);
    const [roomCapacity, setRoomCapacity] = useState(1);
    const [inputs, setInputs] = useState([{ max_persons_per_room: "1", price: "" }]);
    const [imageFile, setImageFile] = useState(null);

    const handlePriceChange = (event, index) => {
        let { name, value } = event.target;
        let onChangeValue = [...inputs];
        onChangeValue[index][name] = value;
        setInputs(onChangeValue);
    };

    const onOpenModal = () => setOpen(true);
    const onCloseModal = () => setOpen(false);

    const initialValues = {
        name: '',
        address: '',
        trip_advisor_reviews: '',
        roomType: '',
        starts: 0,
        trip_advisor: 0,
        cityId: null,
        rating: 0,
        images: ''
    };

    const handleImageUpload = async (file) => {
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axiosInstance.post('/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            return response.upload.fileUrl; // Assuming the API returns the URL of the uploaded image
        } catch (error) {
            console.error('Error uploading image:', error);
            toast.error("Image upload failed");
            throw error;
        }
    };

    const handleRoomCapacityChange = (value) => {
        const newCount = parseInt(value) || 0;
        setRoomCapacity(newCount);
        // Generate new array with auto-assigned max_persons_per_room
        setInputs((prev) => {
            const updated = Array.from({ length: newCount }, (_, idx) => ({
                max_persons_per_room: idx + 1,
                price: prev[idx]?.price || "" // retain existing price if available
            }));
            return updated;
        });
    };

    const onSubmit = async (values, { setSubmitting, resetForm }) => {
        try {
            let imageUrl = '';
            if (imageFile) {
                imageUrl = await handleImageUpload(imageFile);
            }

            await axiosInstance.post('/hotel', { ...values, images: imageUrl, max_persons_per_room: inputs, included: [1, 2] });
            resetForm();
            setImageFile(null);
            onCloseModal();
            if (onSuccess) {
                onSuccess();
            }
            toast.success("Update successful");

        } catch (error) {
            console.error('Error submitting form:', error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div>
            <Button sx={{ textTransform: "none" }} onClick={onOpenModal} className={style.addButtoun}>
                <IoAddSharp className={style.addIcon} /> <p>Add Hotel</p>
            </Button>

            <Modal showCloseIcon={false} open={open} onClose={onCloseModal} center styles={{ modal: { width: "80vw", maxWidth: "100vw", height: "80vh", maxHeight: "80vh" } }}>
                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={onSubmit}
                >
                    {({ errors, touched, setFieldValue }) => (
                        <Form className={style.form}>

                            <div className={style.Field} style={{ alignItems: "center" }}>

                                <div className={style.dividing}>
                                    <Field
                                        size='small'
                                        as={TextField}
                                        name="name"
                                        label="Name"
                                        fullWidth
                                        error={touched.name && !!errors.name}
                                        helperText={<ErrorMessage name="name" />}
                                    />
                                </div>

                                <div className={style.dividing}>
                                    <Autocomplete
                                        size='small'
                                        className={style.dividing}
                                        options={cityData}
                                        getOptionLabel={(option) => option.name}
                                        onChange={(event, value) => setFieldValue("cityId", value ? value.id : null)}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                name="cityId"
                                                label="City"
                                                fullWidth
                                                error={touched.cityId && !!errors.cityId}
                                                helperText={<ErrorMessage name="cityId" />}
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                            <div className={style.Field} style={{ alignItems: "center" }}>

                                <div className={style.dividing}>
                                    <Field
                                        size='small'
                                        as={TextField}
                                        name="rating"
                                        label="Total Ratings"
                                        fullWidth
                                        error={touched.rating && !!errors.rating}
                                        helperText={<ErrorMessage name="rating" />}
                                    />
                                </div>

                                <div className={style.dividing}>
                                    <Field
                                        size='small'
                                        as={TextField}
                                        name="trip_advisor"
                                        label="Trip Advisor Ratings"
                                        fullWidth
                                        error={touched.trip_advisor && !!errors.trip_advisor}
                                        helperText={<ErrorMessage name="trip_advisor" />}
                                    />
                                </div>
                            </div>

                            <div className={style.Field} style={{ alignItems: "center" }} >

                                <div className={style.dividing}>
                                    <Autocomplete
                                        size="small"
                                        fullWidth
                                        options={[1, 2, 3, 4, 5]}
                                        name="starts"
                                        helperText={<ErrorMessage name="starts" />}
                                        getOptionLabel={(option) => option.toString()} // ✅ Convert number to string
                                        renderInput={(params) => (
                                            <TextField {...params} label="Star Rating" type="text" />
                                        )}
                                    />
                                </div>

                                <div className={style.dividing}>
                                    <Field
                                        size='small'
                                        as={TextField}
                                        name="roomType"
                                        label="Room Type"
                                        fullWidth
                                        error={touched.roomType && !!errors.roomType}
                                        helperText={<ErrorMessage name="roomType" />}
                                    />
                                </div>

                                <div className={style.dividing}>
                                    <Field
                                        size='small'
                                        multiline
                                        maxRows={4}
                                        as={TextField}
                                        name="trip_advisor_reviews"
                                        label="Trip Advisor Reviews"
                                        fullWidth
                                        error={touched.trip_advisor_reviews && !!errors.trip_advisor_reviews}
                                        helperText={<ErrorMessage name="trip_advisor_reviews" />}
                                    />
                                </div>
                            </div>

                            <div className={style.Field}>
                                <div className={style.dividing}>
                                    <Field
                                        size='small'
                                        as={TextField}
                                        multiline
                                        minRows={2}
                                        maxRows={4}
                                        fullWidth
                                        name="address"
                                        label="Address"
                                        error={touched.address && !!errors.address}
                                        helperText={<ErrorMessage name="address" />}
                                    />
                                </div>
                            </div>

                            <div className={style.Field}>

                                <Autocomplete
                                    multiple
                                    size='small'
                                    id="checkboxes-tags-demo"
                                    options={indculdeData}
                                    onChange={(event, newValue) => {
                                        console.log(newValue);
                                    }}
                                    className={style.dividing}
                                    disableCloseOnSelect
                                    getOptionLabel={(option) => option.name}
                                    renderOption={(props, option, { selected }) => (
                                        <li {...props}>
                                            <Checkbox
                                                icon={icon}
                                                checkedIcon={checkedIcon}
                                                style={{ marginRight: 8 }}
                                                checked={selected}
                                            />
                                            {option.name}
                                        </li>
                                    )}
                                    renderInput={(params) => (
                                        <TextField {...params} label="Include" placeholder="Include" />
                                    )}
                                />
                                <div className={style.dividing}>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(event) => {
                                            setFieldValue("images", event.currentTarget.files[0]);
                                            setImageFile(event.currentTarget.files[0]);
                                        }}
                                    />
                                </div>
                            </div>

                            <div className={"mt-5"}>

                                <Autocomplete
                                    size="small"
                                    fullWidth
                                    sx={{ minWidth: "180px" }}
                                    options={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
                                    value={roomCapacity}
                                    onChange={(event, newValue) => handleRoomCapacityChange(newValue)}
                                    getOptionLabel={(option) => option.toString()} // ✅ Convert number to string
                                    renderInput={(params) => (
                                        <TextField {...params} label="Max Person Per Room" type="number" />
                                    )}
                                />
                            </div>

                            {inputs.map((item, index) => (
                                <div className={style.dynamicInput} key={index}>

                                    <div className={style.Field}>
                                        <Field
                                            size='small'
                                            as={TextField}
                                            name="roomType"
                                            label="Room Type"
                                            fullWidth
                                            error={touched.roomType && !!errors.roomType}
                                            helperText={<ErrorMessage name="roomType" />}
                                        /></div>
                                    <div className={style.Field}>
                                        <TextField
                                            size="small"
                                            name="price"
                                            label={`Room Price for ${index + 1} Person`}
                                            type="number"
                                            value={item.price}
                                            onChange={(e) => handlePriceChange(e, index)}
                                            sx={{ minWidth: "180px", marginLeft: 0 }}
                                            fullWidth
                                            required={true}
                                        />
                                    </div>
                                </div>
                            ))}

                            <button
                                type="submit"
                                className={style.submitButton}
                                style={{ marginTop: '16px' }}
                            >
                                Submit
                            </button>
                        </Form>
                    )}
                </Formik>
            </Modal>
        </div >
    );
};

export default HotelModal;

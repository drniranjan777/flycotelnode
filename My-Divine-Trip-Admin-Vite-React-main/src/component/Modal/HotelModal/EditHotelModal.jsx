import React, { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Autocomplete, Checkbox, Select, MenuItem } from '@mui/material';
import axiosInstance from '../../../axios/axios';
import * as style from './HotelModal.module.css';

const HotelModal = ({ isOpen, onClose, onSuccess, cityData, indculdeData, initialValues }) => {
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [rating, setRating] = useState('');
    const [roomType, setRoomType] = useState('');
    const [tripAdvisorReviews, setTripAdvisorReviews] = useState('');
    const [tripAdvisorRating, setTripAdvisorRating] = useState('');
    const [action, setAction] = useState('Active');
    const [starts, setStarts] = useState('');
    const [selectedCity, setSelectedCity] = useState(null);
    const [selectedInclude, setSelectedInclude] = useState([]);
    const [images, setImage] = useState(null);
    const [inputs, setInputs] = useState([{ max_persons_per_room: "", price: "" }]);

    useEffect(() => {
        if (initialValues) {
            setName(initialValues.name || '');
            setAddress(initialValues.address || '');
            setRating(initialValues.rating || '');
            setRoomType(initialValues.roomType || '');
            setTripAdvisorReviews(initialValues.trip_advisor_reviews || '');
            setTripAdvisorRating(initialValues.trip_advisor_rating || '');
            setAction(initialValues.action || 'Active');
            setStarts(initialValues.starts || '');
             
            const city = cityData.find(c => c.id === initialValues.city_id);
            setSelectedCity(city || null);

            const includeIds = initialValues.included || [];
            const includes = indculdeData.filter(include => includeIds.includes(include.id));
            setSelectedInclude(includes);

            if (initialValues.max_persons_per_room && initialValues.max_persons_per_room.length > 0) {
                setInputs(initialValues.max_persons_per_room);
            }
        }
    }, [initialValues, cityData, indculdeData]);

    const handleAddInput = () => {
        setInputs([...inputs, { max_persons_per_room: "", price: "" }]);
    };

    const handleChange = (event, index) => {
        let { name, value } = event.target;
        let onChangeValue = [...inputs];
        onChangeValue[index][name] = value;
        setInputs(onChangeValue);
    };

    const handleDeleteInput = (index) => {
        const newArray = [...inputs];
        newArray.splice(index, 1);
        setInputs(newArray);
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
            console.log(response);
            return response.upload.fileUrl;
        } catch (error) {
            console.error('Error uploading image:', error);
            toast.error("Image upload failed");
            throw error;
        }
    };

    const handleSave = async () => {
        let imageUrl = null;
        if (images) {
            imageUrl = await handleImageUpload(images);
        }

        const hotelData = {
            starts,
            name,
            address,
            rating,
            roomType,
            trip_advisor_reviews: tripAdvisorReviews,
            trip_advisor_rating: tripAdvisorRating,
            action,
            cityId: selectedCity ? selectedCity.id : null,
            included: selectedInclude.map(include => include.id),
            images: imageUrl ? imageUrl : initialValues.images,
            max_persons_per_room: inputs,
        };

        if (initialValues) {
            await axiosInstance.patch(`/hotel/${initialValues.id}`, hotelData);
        } else {
            await axiosInstance.post('/hotel', hotelData);
        }

        onSuccess();
        onClose();
    };

    return (
        <Dialog open={isOpen} onClose={onClose}>
            <DialogTitle>{initialValues ? 'Edit Hotel' : 'Add Hotel'}</DialogTitle>
            <DialogContent>
                <TextField
                    margin="dense"
                    label="Name"
                    type="text"
                    fullWidth
                    variant="standard"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <TextField
                    margin="dense"
                    label="Address"
                    type="text"
                    fullWidth
                    variant="standard"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                />
                <TextField
                    margin="dense"
                    label="Rating"
                    type="number"
                    fullWidth
                    variant="standard"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                />
                <TextField
                    margin="dense"
                    label="Starts"
                    type="number"
                    fullWidth
                    variant="standard"
                    value={starts}
                    onChange={(e) => setStarts(e.target.value)}
                />
                <TextField
                    margin="dense"
                    label="Room Type"
                    type="text"
                    fullWidth
                    variant="standard"
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value)}
                />
                <TextField
                    margin="dense"
                    label="Trip Advisor Reviews"
                    type="text"
                    fullWidth
                    variant="standard"
                    value={tripAdvisorReviews}
                    onChange={(e) => setTripAdvisorReviews(e.target.value)}
                />
                <TextField
                    margin="dense"
                    label="Trip Advisor Rating"
                    type="number"
                    fullWidth
                    variant="standard"
                    value={tripAdvisorRating}
                    onChange={(e) => setTripAdvisorRating(e.target.value)}
                />
                <Autocomplete
                    options={cityData}
                    getOptionLabel={(option) => option.name}
                    value={selectedCity}
                    onChange={(event, newValue) => setSelectedCity(newValue)}
                    renderInput={(params) => <TextField {...params} label="City" variant="standard" margin="normal" />}
                    fullWidth
                />
                <Autocomplete
                    multiple
                    size='small'
                    id="checkboxes-tags-demo"
                    options={indculdeData}
                    getOptionLabel={(option) => option.name}
                    value={selectedInclude}
                    onChange={(event, newValue) => setSelectedInclude(newValue)}
                    disableCloseOnSelect
                    renderOption={(props, option, { selected }) => (
                        <li {...props}>
                            <Checkbox
                                style={{ marginRight: 8 }}
                                checked={selected}
                            />
                            {option.name}
                        </li>
                    )}
                    renderInput={(params) => (
                        <TextField {...params} label="Include" placeholder="Include" />
                    )}
                    fullWidth
                />
                <input
                    accept="image/*"
                    type="file"
                    onChange={(e) => setImage(e.target.files[0])}
                    style={{ marginTop: 16 }}
                />
                <div>
                    <Select
                        size='small'
                        sx={{ maxWidth: "200px", marginTop:"10px" }}
                        value={action}
                        onChange={(event) => setAction(event.target.value)}
                    >
                        <MenuItem value="Active">Active</MenuItem>
                        <MenuItem value="Inactive">Inactive</MenuItem>
                        <MenuItem value="Delete">Delete</MenuItem>
                    </Select>
                </div>
                {inputs.map((item, index) => (
                    <div className={style.dynamicInput} key={index}>
                        <TextField
                            size='small'
                            name="max_persons_per_room"
                            label="Max Person per Room"
                            type="text"
                            value={item.max_persons_per_room}
                            onChange={(event) => handleChange(event, index)}
                            sx={{ minWidth: "180px" }}
                            fullWidth
                        />
                        <TextField
                            size='small'
                            name="price"
                            label="Price"
                            type="text"
                            value={item.price}
                            onChange={(event) => handleChange(event, index)}
                            sx={{ minWidth: "180px" }}
                            fullWidth
                            style={{ marginLeft: '8px' }}
                        />
                        {inputs.length > 1 && (
                            <Button onClick={() => handleDeleteInput(index)}>Delete</Button>
                        )}
                        {index === inputs.length - 1 && (
                            <Button onClick={handleAddInput}>Add</Button>
                        )}
                    </div>
                ))}
            </DialogContent>
            <DialogActions>
                <Button size='small' variant="contained" onClick={onClose}>Close</Button>
                <Button size='small' variant="contained" onClick={handleSave}>Save</Button>
            </DialogActions>
        </Dialog>
    );
};

export default HotelModal;
import React, { useState, useEffect } from 'react';
import TextField from '@mui/material/TextField';
import { Button, Checkbox, Dialog, DialogContent, FormControlLabel } from '@mui/material';
import * as style from './PackageModal.module.css';
import axiosInstance from '../../../axios/axios';
import { toast } from "react-toastify";
import Autocomplete from '@mui/material/Autocomplete';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;
import { IoCloudUploadOutline } from "react-icons/io5";
import CabSelector from '../../Package/CabSelector';
import { Html } from '@mui/icons-material';

const EditPackageModal = ({ isOpen, onClose, onSuccess, cityData, indculdeData, categoryData, initialValues }) => {

    const [open, setOpen] = useState(false);
    const [inputs, setInputs] = useState([{ title: "", description: "" }]);
    const [selectedOptions, setSelectedOptions] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    // const [itineraryDays, setItineraryDays] = useState([{ day: 1, itineraries: [""] }]);
    const [itineraryDays, setItineraryDays] = useState([{ day: 1, itineraries: [""], image: null }]);

    const [formData, setFormData] = useState({
        id: '',
        name: '',
        flightIncluded: false,
        night: 0,
        day: 0,
        flightStops: 0,
        travelConvenienceFee: {
            adult: '',
            child: '',
            infants: ''
        },
        itenarary: [],
        basePrice: 0,
        miscellaneousFees: 0,
        arrivalFlightTime: null,
        departureFlightTime: null,
    });
    const [cities, setCities] = useState([{ cityId: '', day: 1, night: 1 }]);


    const flightTimes = [
        { label: "AnyTime", value: "00:00:00" },
        { label: "Morning", value: "08:00:00" },
        { label: "Afternoon", value: "14:00:00" },
        { label: "Evening", value: "19:00:00" },
        { label: "Night", value: "01:00:00" }
    ];

    const categoryOptions = [
        { id: 1, name: 'Deluxe' },
        { id: 2, name: 'Premium' },
        { id: 3, name: 'Super Deluxe' }
    ];

    const [selectedCityIds, setSelectedCityIds] = useState([]);
    const [cabs, setCabs] = useState([]);
    const [hotels, setHotels] = useState([]);
    const [selectedCabs, setSelectedCabs] = useState([]);
    const [selectedHotels, setSelectedHotels] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [roomType, setRoomType] = useState('');

    useEffect(() => {
        if (initialValues) {
            setFormData({
                id: initialValues.id,
                name: initialValues.name,
                flightIncluded: initialValues.flightIncluded,
                night: initialValues.night,
                day: initialValues.day,
                flightStops: initialValues.flightStops,
                travelConvenienceFee: {
                    adult: initialValues.travelConvenienceFee.adult,
                    child: initialValues.travelConvenienceFee.child,
                    infants: initialValues.travelConvenienceFee.infants
                },
                itenarary: initialValues.itenarary,
                basePrice: initialValues.basePrice,
                miscellaneousFees: initialValues.miscellaneousFees,
                arrivalFlightTime: initialValues.arrivalFlightTime,
                departureFlightTime: initialValues.departureFlightTime
            });
            setInputs(initialValues.metaData || []);

            setCities(initialValues.cities.map(city => ({
                cityId: city.cityId.id,
                day: city.day,
                night: city.night
            })) || [{ cityId: '', day: 1, night: 1 }]);

            setSelectedOptions(initialValues.included || []);
            setSelectedCategories(initialValues.categoryId || []);
            setSelectedCabs(initialValues.cab || []);
            setSelectedCategory(initialValues.packageType || '');
            setRoomType(initialValues.overview || '');

            if (initialValues?.itenarary) {
                setItineraryDays(initialValues.itenarary);
            }

            let categoryIds = initialValues.categoryId.map(category => category.id);
            setSelectedCategories(categoryData.filter(cd => categoryIds.includes(cd.id)));

            let cityIds = initialValues.cities.map(city => city.cityId.id).filter(id => id !== '');
            setSelectedCityIds(cityIds);

            let hotelIdsToSelect = initialValues.hotel.flatMap(h => h.hotal);
            setSelectedHotels(hotels.filter(hlt => hotelIdsToSelect.includes(hlt.id)));

        }
    }, [initialValues, cityData, indculdeData]);

    const handleAddInput = () => {
        setInputs([...inputs, { title: "", description: "" }]);
    };

    const handleChange = (event, index) => {
        const { name, value } = event.target;
        const newInputs = [...inputs];
        newInputs[index][name] = value;
        setInputs(newInputs);
    };

    const handleDeleteInput = (index) => {
        const newArray = [...inputs];
        newArray.splice(index, 1);
        setInputs(newArray);
    };

    const handleAddCity = () => {
        setCities([...cities, { cityId: '', day: 1, night: 1 }]);
    };

    const handleDeleteCity = (index) => {
        const newCities = [...cities];
        const removedCity = newCities.splice(index, 1)[0];
        setCities(newCities);

        // Update the allHotelId state
        setallHotelId(prevAllHotelId => {
            const updatedAllHotelId = removeHotelIds(removedCity.cityId, prevAllHotelId);
            if (updatedAllHotelId.length > 0) {
                getHotel(updatedAllHotelId);
            }
            return updatedAllHotelId;
        });
    };

    function addIfNotExists(value, array) {
        if (!array.includes(value)) {
            array.push(value);
        }
        return array;
    }

    const getHotel = async (hotelIds) => {
        let data = await axiosInstance.get(`/hotel?cityId=${hotelIds}`);
    }

    const handleCityChange = (index, field, value) => {
        const newCities = [...cities];
        newCities[index][field] = value;
        setCities(newCities);
        const cityIds = newCities.map(city => city.cityId).filter(id => id !== '');
        setSelectedCityIds(cityIds);
    };

    function addIfNotExists(value, array) {
        if (!array.includes(value)) {
            array.push(value);
        }
        return array;
    }

    function removeHotelIds(value, array) {
        return array.filter(item => item !== value);
    }

    const onCloseModal = () => setOpen(false);

    const handleInputChange = (event) => {
        const { name, value } = event.target;
        setFormData({
            ...formData,
            [name]: value,
        });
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

    function mapHotelIds(hotels) {
        const cityMap = {};
        hotels.forEach((hotel) => {
            const { city_id, id, name } = hotel;
            if (!cityMap[city_id]) {
                cityMap[city_id] = {
                    cityId: city_id,
                    hotal: [],
                };
            }
            cityMap[city_id].hotal.push(id);
        });
        return Object.values(cityMap);
    }

    const mapIncluded = (included) => {
        let values = [];
        included.forEach((item) => {
            values.push(item.id);
        });
        return values;
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        try {
            let imageUrl = '';
            if (selectedFile) {
                imageUrl = await handleImageUpload(selectedFile);
            }
            const payload = {
                ...formData,
                metaData: inputs,
                categoryId: selectedCategories.map(category => category.id),
                cities,
                images: imageUrl,
                included: mapIncluded(selectedOptions),
                hotel: mapHotelIds(selectedHotels),
                cab: selectedCabs,
                packageType: selectedCategory,
                overview: roomType,
                arrivalFlightTime: formData.flightIncluded ? formData.arrivalFlightTime : null,
                departureFlightTime: formData.flightIncluded ? formData.departureFlightTime : null,
            };
            console.log(payload);
            await axiosInstance.patch(`/package/${formData.id}`, payload);

            setFormData({
                name: '',
                flightIncluded: false,
                night: 0,
                day: 0,
                flightStops: 0,
                travelConvenienceFee: {
                    adult: '',
                    child: '',
                    infants: ''
                },
                itenarary: [],
                basePrice: 0,
                miscellaneousFees: 0
            });
            setInputs([{ title: "", description: "" }]);
            setCities([{ cityId: '', day: 1, night: 1 }]);
            setSelectedCategories([])
            setSelectedFile(null)
            setSelectedOptions([])
            setSelectedHotels([])
            setSelectedCategory([])
            setSelectedCategory("")
            setRoomType("")

            if (onSuccess) {
                onSuccess();
            }
            toast.success("Update successful");
            if (onClose) {
                onClose();
            }
        } catch (error) {
            console.error('Error submitting form:', error);
        }
    };

    const handleTravelConvenienceFeeChange = (event) => {
        const { name, value } = event.target;
        setFormData({
            ...formData,
            travelConvenienceFee: {
                ...formData.travelConvenienceFee,
                [name]: value
            }
        });
    };

    const handleMiscellaneousFeesChange = (event) => {
        const { name, value } = event.target;
        setFormData({
            ...formData,
            miscellaneousFees: value
        });
    }

    const handleArrivalFlightTimeChange = (event) => {
        const { name, value } = event.target;
        setFormData({
            ...formData,
            arrivalFlightTime: value
        });
    }

    const handleDepartureFlightTimeChange = (event) => {
        const { name, value } = event.target;
        setFormData({
            ...formData,
            departureFlightTime: value
        });
    }

    const handleFileChange = (event) => {
        console.log(event.target.files[0]);
        setSelectedFile(event.target.files[0]);
    };

    // const handleItineraryChange = (dayIndex, itineraryIndex, value) => {
    //     const updatedItineraryDays = [...itineraryDays];
    //     updatedItineraryDays[dayIndex].itineraries[itineraryIndex] = value;
    //     setItineraryDays(updatedItineraryDays);
    //     setFormData({ ...formData, itenarary: updatedItineraryDays });
    // };
    const handleItineraryChange = (dayIndex, itineraryIndex, value) => {
        const updatedItineraryDays = [...itineraryDays];
        updatedItineraryDays[dayIndex].itineraries[itineraryIndex] = value;
        setItineraryDays(updatedItineraryDays);
        setFormData({ ...formData, itenarary: updatedItineraryDays });
    };

    const handleItineraryImageChange = async (dayIndex, event) => {
        const file = event.target.files[0];
        if (file) {
            try {
                const imageUrl = await handleImageUpload(file);
                const updatedItineraryDays = [...itineraryDays];
                updatedItineraryDays[dayIndex].image = imageUrl;
                setItineraryDays(updatedItineraryDays);
                setFormData({ ...formData, itenarary: updatedItineraryDays });
            } catch (error) {
                console.error('Error uploading itinerary image:', error);
                toast.error("Itinerary image upload failed");
            }
        }
    };

    const handleAddItinerary = (dayIndex) => {
        const updatedItineraryDays = [...itineraryDays];
        updatedItineraryDays[dayIndex].itineraries.push("");
        setItineraryDays(updatedItineraryDays);
    };

    const handleDeleteItinerary = (dayIndex, itineraryIndex) => {
        const updatedItineraryDays = [...itineraryDays];
        updatedItineraryDays[dayIndex].itineraries.splice(itineraryIndex, 1);
        setItineraryDays(updatedItineraryDays);
    };

    const getCabs = async () => {
        const { cabs } = await axiosInstance.get("/cabs")
        setCabs(cabs.rows)
    }

    const getHotels = async (cityIds) => {
        if (cityIds.length === 0) return;
        try {
            const response = await axiosInstance.get(`/hotel?cityId=${cityIds.join(',')}`);
            console.log(response);
            setHotels(response.hotel.rows);
        } catch (error) {
            console.error('Error fetching hotels:', error);
            toast.error("Failed to fetch hotels");
        }
    }
    useEffect(() => {
        if (selectedCityIds.length > 0) {
            getHotels(selectedCityIds);
        }
    }, [selectedCityIds]);

    // useEffect(() => {
    //     const daysArray = Array.from({ length: formData.day }, (_, i) => ({
    //         day: i + 1,
    //         itineraries: [""]
    //     }));
    //     setItineraryDays(daysArray);
    // }, [formData.day]);

    // useEffect(() => {
    //     const daysArray = Array.from({ length: formData.day }, (_, i) => ({
    //         day: i + 1,
    //         itineraries: [""],
    //         image: null
    //     }));
    //     setItineraryDays(daysArray);
    // }, [formData.day]);


    useEffect(() => {
        getCabs()
    }, []);

    useEffect(() => {
        // console.log(formData);
    }, [formData]);

    return (
        <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="md">
            <div>
                <DialogContent>


                    <form className={style.form} onSubmit={handleSubmit}>

                        <div className={""}>
                            <div><h2>Cities</h2></div>
                            <div>
                                {cities.map((city, index) => (
                                    <div className={style.dynamicInput} key={index}>
                                        <Autocomplete
                                            size='small'
                                            sx={{ flex: 1 }}
                                            fullWidth
                                            options={cityData}
                                            value={cityData.find(option => option.id === city.cityId) || null}
                                            getOptionLabel={(option) => option.name}
                                            onChange={(event, value) => handleCityChange(index, 'cityId', value ? value.id : '')}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    name="cityId"
                                                    label="City"
                                                    fullWidth
                                                />
                                            )}
                                        />
                                        <TextField
                                            size='small'
                                            name="day"
                                            label="Day"
                                            type="number"
                                            value={city.day}
                                            onChange={(event) => handleCityChange(index, 'day', event.target.value)}
                                            fullWidth

                                        />
                                        <TextField
                                            size='small'
                                            name="night"
                                            label="Night"
                                            type="number"
                                            value={city.night}
                                            onChange={(event) => handleCityChange(index, 'night', event.target.value)}

                                            fullWidth

                                        />
                                        <div style={{ flex: 1 }}>
                                            {index === cities.length - 1 && (
                                                <Button style={{ backgroundColor: "#1C4E80", color: "#FFFFFF", marginRight: "10px" }} onClick={handleAddCity}>Add</Button>
                                            )}
                                            {cities.length > 1 && (
                                                <Button style={{ backgroundColor: "#1C4E80", color: "#FFFFFF", }} onClick={() => handleDeleteCity(index)}>Delete</Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className={style.Field} style={{ alignItems: "center" }}>

                            <div className={style.dividing}>
                                <Autocomplete
                                    size="small"
                                    sx={{ flex: 1 }}
                                    fullWidth
                                    options={categoryOptions}
                                    value={selectedCategory ? categoryOptions.find(option => option.id === selectedCategory) : null}
                                    getOptionLabel={(option) => option.name}
                                    onChange={(event, value) => setSelectedCategory(value ? value.id : '')}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            name="category"
                                            label="Package type"
                                            fullWidth
                                        />
                                    )}
                                />

                                <TextField
                                    size='small'
                                    sx={{ flex: 1 }}
                                    name="flightStops"
                                    label="Flight Stops"
                                    type="number"
                                    value={formData.flightStops}
                                    onChange={handleInputChange}
                                    fullWidth
                                />
                                <TextField
                                    size='small'
                                    sx={{ flex: 1 }}
                                    name="night"
                                    label="Night"
                                    type="number"
                                    value={formData.night}
                                    onChange={handleInputChange}
                                    fullWidth
                                />
                                <TextField
                                    size='small'
                                    sx={{ flex: 1 }}
                                    name="day"
                                    label="Day"
                                    type="number"
                                    value={formData.day}
                                    onChange={handleInputChange}
                                    fullWidth
                                />
                            </div>
                        </div>

                        <div className={style.Field}>
                            <div className={style.dividing}>

                                <TextField
                                    size='small'
                                    name="name"
                                    label="Name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    fullWidth
                                />

                                <TextField
                                    size="small"
                                    name="roomType"
                                    label="Description"
                                    value={roomType}
                                    onChange={(event) => setRoomType(event.target.value)}
                                    fullWidth
                                />
                            </div>
                        </div>

                        <div className={style.Field}>
                            <div className={style.dividing}>
                                <Autocomplete
                                    multiple
                                    size='small'
                                    sx={{ flex: 1 }}
                                    id="checkboxes-tags-demo"
                                    options={indculdeData}
                                    value={selectedOptions}
                                    onChange={(event, newValue) => setSelectedOptions(newValue.map(option => option.id))}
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
                            </div>

                            <div className={style.dividing}>
                                <Autocomplete
                                    multiple
                                    size="small"
                                    sx={{ flex: 1 }}
                                    id="checkboxes-tags-demo"
                                    options={categoryData}
                                    value={selectedCategories}
                                    onChange={(event, newValue) => setSelectedCategories(newValue)}
                                    disableCloseOnSelect
                                    getOptionLabel={(option) => option?.name || ''}
                                    renderOption={(props, option, { selected }) => {
                                        const { key, ...rest } = props;
                                        return (
                                            <li key={key} {...rest}>
                                                <Checkbox
                                                    icon={icon}
                                                    checkedIcon={checkedIcon}
                                                    style={{ marginRight: 8 }}
                                                    checked={selected}
                                                />
                                                {option.name}
                                            </li>
                                        );
                                    }}
                                    renderInput={(params) => (
                                        <TextField {...params} label="Category" placeholder="Category" />
                                    )}
                                />
                            </div>
                        </div>

                        <div className={style.Field}>
                            <div className={style.dividing}>
                                {/* <Autocomplete
                                multiple
                                size='small'
                                sx={{ flex: 1 }}
                                id="cabs-autocomplete"
                                options={cabs}
                                value={selectedCabs}
                                onChange={(event, newValue) => setSelectedCabs(newValue)}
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
                                    <TextField {...params} label="Cabs" placeholder="Select Cabs" />
                                )}
                            /> */}
                                <CabSelector cabs={cabs} preselectedCabs={selectedCabs} onSelectionChange={setSelectedCabs} />

                            </div>

                            <div className={style.dividing}>
                                <Autocomplete
                                    multiple
                                    size="small"
                                    sx={{ flex: 1 }}
                                    id="hotels-autocomplete"
                                    options={hotels}
                                    value={selectedHotels}
                                    onChange={(event, newValue) => setSelectedHotels(newValue)}
                                    disableCloseOnSelect
                                    getOptionLabel={(option) => option?.name || ''}
                                    isOptionEqualToValue={(option, value) => option.id == value.id} // ✅ Required to match by ID
                                    renderOption={(props, option, { selected }) => {
                                        const { key, ...rest } = props;
                                        return (
                                            <li key={key} {...rest}>
                                                <Checkbox
                                                    icon={icon}
                                                    checkedIcon={checkedIcon}
                                                    style={{ marginRight: 8 }}
                                                    checked={selected}
                                                />
                                                {option.name}
                                            </li>
                                        );
                                    }}
                                    renderInput={(params) => (
                                        <TextField {...params} label="Hotels" placeholder="Select Hotels" />
                                    )}
                                />
                            </div>
                        </div>

                        <div className={style.Field}>
                            <div className={style.dynamicInput}>
                                <Button
                                    component="label"
                                    variant="contained"
                                    size='small'
                                    startIcon={<IoCloudUploadOutline />}
                                >
                                    Upload file
                                    <input
                                        type="file"
                                        hidden
                                        onChange={(event) => handleFileChange(event)}
                                    />
                                </Button>
                                {selectedFile && <p style={{ marginLeft: "10px" }}>File selected: {selectedFile.name}</p>}


                                <div style={{ flex: 1 }} className={style.fieldContainer}>
                                    <FormControlLabel
                                        control={<Checkbox checked={formData.flightIncluded} onChange={(event) => setFormData({ ...formData, flightIncluded: event.target.checked })} name="flightIncluded" />}
                                        label="Flight Included"
                                    />
                                </div>

                            </div>
                        </div>

                        {formData.flightIncluded && (
                            <div className={style.dividing} style={{ marginTop: '40px' }}>
                                <div style={{ flex: 1 }} className={style.fieldContainer} >
                                    <Autocomplete
                                        options={flightTimes}
                                        getOptionLabel={(option) => option.label}
                                        value={flightTimes.find(option => option.value === formData.arrivalFlightTime) || null}
                                        onChange={(event, newValue) => {
                                            handleArrivalFlightTimeChange({ target: { name: "arrivalFlightTime", value: newValue ? newValue.value : "" } });
                                        }}
                                        renderInput={(params) => <TextField {...params} label="Arrival Flight Time" fullWidth size="small" />}
                                    />
                                </div>

                                <div style={{ flex: 1 }} className={style.fieldContainer}>
                                    <Autocomplete
                                        options={flightTimes}
                                        getOptionLabel={(option) => option.label}
                                        value={flightTimes.find(option => option.value === formData.departureFlightTime) || null}
                                        onChange={(event, newValue) => {
                                            handleDepartureFlightTimeChange({ target: { name: "departureFlightTime", value: newValue ? newValue.value : "" } });
                                        }}
                                        renderInput={(params) => <TextField {...params} label="Departure Flight Time" fullWidth size="small" />}
                                    />
                                </div>
                            </div>
                        )}

                        <div className={style.Field} style={{ alignItems: "center", marginTop: '40px' }}>
                            <p style={{ flex: 1 }}>Travel Convenience Fee</p>

                            <TextField
                                size='small'
                                sx={{ flex: 1 }}
                                multiline
                                maxRows={4}
                                name="adult"
                                label="Adult"
                                value={formData.travelConvenienceFee.adult}
                                onChange={handleTravelConvenienceFeeChange}
                                fullWidth
                            />

                            <TextField
                                size='small'
                                sx={{ flex: 1 }}
                                multiline
                                maxRows={4}
                                name="child"
                                label="Child"
                                value={formData.travelConvenienceFee.child}
                                onChange={handleTravelConvenienceFeeChange}
                                fullWidth
                            />

                            <TextField
                                size='small'
                                sx={{ flex: 1 }}
                                multiline
                                maxRows={4}
                                name="infants"
                                label="Infants"
                                value={formData.travelConvenienceFee.infants}
                                onChange={handleTravelConvenienceFeeChange}
                                fullWidth
                            />
                        </div>

                        <div className={style.Field} style={{ alignItems: "center", marginTop: '40px' }}>
                            <p style={{ flex: 1 }}>Miscellaneous Fee</p>

                            <TextField
                                size='small'
                                sx={{ flex: 1 }}
                                multiline
                                maxRows={4}
                                name="miscellaneousFees"
                                label="Miscellaneous Fees"
                                value={formData.miscellaneousFees}
                                onChange={handleMiscellaneousFeesChange}
                                fullWidth
                            />
                        </div>

                        <div className={style.Field} style={{ marginTop: '40px' }}>
                            <p style={{ flex: 1 }}>Meta Data</p>

                            {inputs.map((item, index) => (
                                <div className={style.dynamicInput} key={index}>

                                    <TextField
                                        size='small'
                                        name="title"
                                        label="Title"
                                        type="text"
                                        value={item.title}
                                        onChange={(event) => handleChange(event, index)}
                                        sx={{ flex: 1 }}
                                        fullWidth
                                    />
                                    <TextField
                                        size='small'
                                        name="description"
                                        label="Description"
                                        type="text"
                                        value={item.description}
                                        onChange={(event) => handleChange(event, index)}
                                        sx={{ flex: 1 }}
                                        fullWidth
                                    />
                                    <div style={{ flex: 1 }}>
                                        {index === inputs.length - 1 && (
                                            <Button style={{ backgroundColor: "#1C4E80", color: "#FFFFFF", marginRight: "10px" }} onClick={handleAddInput}>Add</Button>
                                        )}
                                        {inputs.length > 1 && (
                                            <Button style={{ backgroundColor: "#1C4E80", color: "#FFFFFF", }} onClick={() => handleDeleteInput(index)}>Delete</Button>
                                        )}

                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* <div style={{ marginTop: "40px" }}>
                        <p>itenarary Day</p>
                        {itineraryDays.map((dayItem, dayIndex) => (
                            <div key={dayIndex}>
                                <p style={{ marginTop: "20px" }}>Day: {dayItem.day}</p>
                                {dayItem.itineraries.map((itenarary, itineraryIndex) => (
                                    <div className={style.ItinerarydynamicInput} key={itineraryIndex}>
                                        <TextField
                                            size='small'
                                            name="itenarary"
                                            label={`itenarary ${itineraryIndex + 1}`}
                                            type="text"
                                            value={itenarary}
                                            onChange={(event) => handleItineraryChange(dayIndex, itineraryIndex, event.target.value)}

                                            fullWidth
                                        />
                                        <div style={{ flex: 1 }}>
                                            {dayItem.itineraries.length > 1 && (
                                                <Button style={{ backgroundColor: "#1C4E80", color: "#FFFFFF", marginRight: "10px" }} onClick={() => handleDeleteItinerary(dayIndex, itineraryIndex)}>Delete</Button>
                                            )}
                                            {itineraryIndex === dayItem.itineraries.length - 1 && (
                                                <Button style={{ backgroundColor: "#1C4E80", color: "#FFFFFF", marginRight: "10px" }} onClick={() => handleAddItinerary(dayIndex)}>Add</Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div> */}
                        <div style={{ marginTop: "40px" }}>
                            <p>Itinerary Days</p>
                            {(itineraryDays || []).map((dayItem, dayIndex) => (
                                <div key={dayIndex}>
                                    <p style={{ marginTop: "20px" }}>Day: {dayItem.day}</p>
                                    {dayItem.itineraries.map((itinerary, itineraryIndex) => (
                                        <div className={style.ItinerarydynamicInput} key={itineraryIndex}>
                                            <TextField
                                                size='small'
                                                name="itinerary"
                                                label={`Itinerary ${itineraryIndex + 1}`}
                                                type="text"
                                                value={itinerary || ''}
                                                onChange={(event) => handleItineraryChange(dayIndex, itineraryIndex, event.target.value)}
                                                fullWidth
                                            />
                                            <div style={{ flex: 1 }}>
                                                {dayItem.itineraries.length > 1 && (
                                                    <Button
                                                        style={{ backgroundColor: "#1C4E80", color: "#FFFFFF", marginRight: "10px" }}
                                                        onClick={() => handleDeleteItinerary(dayIndex, itineraryIndex)}
                                                    >
                                                        Delete
                                                    </Button>
                                                )}
                                                {itineraryIndex === dayItem.itineraries.length - 1 && (
                                                    <Button
                                                        style={{ backgroundColor: "#1C4E80", color: "#FFFFFF", marginRight: "10px" }}
                                                        onClick={() => handleAddItinerary(dayIndex)}
                                                    >
                                                        Add
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                    <div className={style.ItinerarydynamicInput}>
                                        <Button
                                            component="label"
                                            variant="contained"
                                            startIcon={<IoCloudUploadOutline />}
                                            style={{ marginTop: "10px" }}
                                        >
                                            Upload Day {dayItem.day} Image
                                            <input
                                                type="file"
                                                hidden
                                                onChange={(event) => handleItineraryImageChange(dayIndex, event)}
                                            />
                                        </Button>
                                        <p style={{ marginLeft: "10px", color: dayItem.image ? "green" : "gray" }}>
                                            {dayItem.image ? "Image uploaded" : "No image uploaded"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Button type="submit" className={style.submitButton} style={{ marginTop: '16px' }}>
                            Submit
                        </Button>
                    </form>
                </DialogContent>
            </div>
        </Dialog>
    );
};

export default EditPackageModal;

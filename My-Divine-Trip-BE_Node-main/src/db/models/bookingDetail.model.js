module.exports = (sequelize, DataTypes) => {
    const BookingDetail = sequelize.define(
        'booking_details',
        {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                primaryKey: true,
                autoIncrement: true,
            },
            userId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            packageId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            hotelIds: {
                type: DataTypes.ARRAY(DataTypes.INTEGER),
                allowNull: true,
            },
            cabIds: {
                type: DataTypes.ARRAY(DataTypes.INTEGER),
                allowNull: true,
            },
            flightBookingPayload: {
                type: DataTypes.JSON,
                allowNull: true,
            },
            flightBookingId : {
                type: DataTypes.STRING,
                allowNull: true,
            },
            returnFlightBookingPayload: {
                type: DataTypes.JSON,
                allowNull: true,
            },
            returnFlightBookingId : {
                type: DataTypes.STRING,
                allowNull: true,
            },
            paymentId: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            paymentDetails: {
                type: DataTypes.JSON,
                allowNull: true,
            },
            totalAmount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
            },
            adult: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            child: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            infant: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            startDate: {
                type: DataTypes.DATEONLY,
                allowNull: false,
            },
            endDate: {
                type: DataTypes.DATEONLY,
                allowNull: false,
            },
            passengersDetails: {
                type: DataTypes.JSON,
                allowNull: false,
            },
            status: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            }
        },
        {
            timestamps: true,
            underscored: true,
        }
    );
    
    return BookingDetail;
};

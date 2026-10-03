module.exports = (sequelize, DataTypes) => {
    const role = sequelize.define(
        'payment',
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
            payMent: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
            },
            created_date_time: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
                allowNull: false,
            },
            modified_date_time: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
                allowNull: false,
            },
        },
        {
            /**
             * By default, sequelize will automatically transform all passed model names into plural
             * References: https://sequelize.org/master/manual/model-basics.html#table-name-inference
             */
            tableName: 'role',
        }
    );


    return role;
};

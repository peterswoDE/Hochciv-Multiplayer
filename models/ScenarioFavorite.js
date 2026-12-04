const { DataTypes } = require('sequelize');

/**
 * A player's favourite among the published challenges (#144, utils/scenario.js). The challenge's
 * own `favorites` column counts them, so the browser can sort by it without a join. A favourite of
 * a challenge that is unpublished stays – it shows up again when the challenge is published again.
 */
module.exports = (sequelize) => sequelize.define('ScenarioFavorite', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    scenarioId: { type: DataTypes.UUID, allowNull: false },
}, {
    tableName: 'scenario_favorites',
    timestamps: true,
    updatedAt: false,
    // a named index, not `unique: true` (see models/CustomMap.js)
    indexes: [
        { name: 'scenario_favorites_user_scenario_key', unique: true, fields: ['userId', 'scenarioId'] },
        { name: 'scenario_favorites_scenario', fields: ['scenarioId'] },
    ],
});

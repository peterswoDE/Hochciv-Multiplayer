const { DataTypes } = require('sequelize');

/**
 * A challenge made by a player (#144, utils/scenario.js): the game state of a replay turn,
 * cleaned (no names, no log, no dice), the empire the challenger plays (`seat`, its index in
 * state.players), the goal ({ type: 'win' | 'winBy' | 'survive' | 'points', rounds, points }),
 * the KI level of the other empires and the secret fixed dice (`seed`, the same in every attempt).
 * The author may change the turn first (the editor, client/scenario-edit.js); `edits` counts it.
 * `version`: the engine the state comes from (the replay's).
 *
 * Publishing gives it a 6-character `code`, as maps get one (maps/service.js); unpublishing sets
 * it back to null.
 */
module.exports = (sequelize) => sequelize.define('Scenario', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    ownerId: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING(40), allowNull: false },
    description: { type: DataTypes.STRING(300), allowNull: false, defaultValue: '' },
    version: { type: DataTypes.STRING(32), allowNull: true },
    state: { type: DataTypes.JSONB, allowNull: false },
    seat: { type: DataTypes.INTEGER, allowNull: false },
    goal: { type: DataTypes.JSONB, allowNull: false },
    kiLevel: { type: DataTypes.STRING(20), allowNull: false },
    seed: { type: DataTypes.INTEGER, allowNull: false },
    sourceGameId: { type: DataTypes.UUID, allowNull: true },
    sourceTurn: { type: DataTypes.INTEGER, allowNull: true },
    code: { type: DataTypes.STRING(6), allowNull: true },
    publishedAt: { type: DataTypes.DATE, allowNull: true },
    // players who marked it as a favourite (ScenarioFavorite)
    favorites: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    // changes the author made in the editor before saving (client/scenario-edit.js)
    edits: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    // attempts started by others than the owner
    plays: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, {
    tableName: 'scenarios',
    timestamps: true,
    // unique as a named index, not `unique: true` (see models/CustomMap.js)
    indexes: [
        { name: 'scenarios_code_key', unique: true, fields: ['code'] },
        { name: 'scenarios_owner', fields: ['ownerId'] },
        { name: 'scenarios_published', fields: ['publishedAt'] },
    ],
});

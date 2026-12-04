/**
 * Challenge browser (#144, utils/scenario.js): favourites of published challenges.
 *
 *   · scenario_favorites: one row per player and challenge they marked (★); they go with their
 *     challenge.
 *   · scenarios.favorites: how many players marked it – the browser sorts by it without a join.
 */
exports.up = async db => {
    await db.query('ALTER TABLE scenarios ADD COLUMN IF NOT EXISTS favorites integer NOT NULL DEFAULT 0');
    await db.query(`CREATE TABLE IF NOT EXISTS scenario_favorites (
        id uuid PRIMARY KEY,
        "userId" uuid NOT NULL,
        "scenarioId" uuid NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
        "createdAt" timestamp with time zone NOT NULL
    )`);
    await db.query('CREATE UNIQUE INDEX IF NOT EXISTS scenario_favorites_user_scenario_key ON scenario_favorites ("userId", "scenarioId")');
    await db.query('CREATE INDEX IF NOT EXISTS scenario_favorites_scenario ON scenario_favorites ("scenarioId")');
};

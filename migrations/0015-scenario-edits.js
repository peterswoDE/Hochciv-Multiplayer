/**
 * Challenge editor (#144, client/scenario-edit.js): how many changes the author made to the replay
 * turn before saving it – the challenge page says the situation is edited.
 */
exports.up = async db => {
    await db.query('ALTER TABLE scenarios ADD COLUMN IF NOT EXISTS edits integer NOT NULL DEFAULT 0');
};

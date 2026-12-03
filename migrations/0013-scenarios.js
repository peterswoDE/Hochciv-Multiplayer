/**
 * Challenges made by players (#144, utils/scenario.js): a situation from a replay turn, a goal,
 * played alone against the KI as a Rundenspiel.
 *
 *   · scenarios: one row per challenge – its owner, name, the cleaned game state it starts from
 *     (with its engine version), the challenger's empire (`seat`, a state index), the goal, the
 *     KI level, the secret fixed dice (`seed`) and, published, its 6-character code.
 *   · scenario_results: one row per attempt, made when it starts (asyncId: its Rundenspiel) and
 *     filled in when that game ends; they go with their challenge.
 */
exports.up = async db => {
    await db.query(`CREATE TABLE IF NOT EXISTS scenarios (
        id uuid PRIMARY KEY,
        "ownerId" uuid NOT NULL,
        name varchar(40) NOT NULL,
        description varchar(300) NOT NULL DEFAULT '',
        version varchar(32),
        state jsonb NOT NULL,
        seat integer NOT NULL,
        goal jsonb NOT NULL,
        "kiLevel" varchar(20) NOT NULL,
        seed integer NOT NULL,
        "sourceGameId" uuid,
        "sourceTurn" integer,
        code varchar(6),
        "publishedAt" timestamp with time zone,
        plays integer NOT NULL DEFAULT 0,
        "createdAt" timestamp with time zone NOT NULL,
        "updatedAt" timestamp with time zone NOT NULL
    )`);
    await db.query('CREATE UNIQUE INDEX IF NOT EXISTS scenarios_code_key ON scenarios (code)');
    await db.query('CREATE INDEX IF NOT EXISTS scenarios_owner ON scenarios ("ownerId")');
    await db.query('CREATE INDEX IF NOT EXISTS scenarios_published ON scenarios ("publishedAt")');

    await db.query(`CREATE TABLE IF NOT EXISTS scenario_results (
        id uuid PRIMARY KEY,
        "scenarioId" uuid NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
        "userId" uuid NOT NULL,
        username varchar(255) NOT NULL,
        "asyncId" uuid,
        finished boolean NOT NULL DEFAULT false,
        won boolean NOT NULL DEFAULT false,
        rounds integer,
        points integer,
        "gameId" uuid,
        "finishedAt" timestamp with time zone,
        "createdAt" timestamp with time zone NOT NULL,
        "updatedAt" timestamp with time zone NOT NULL
    )`);
    await db.query('CREATE INDEX IF NOT EXISTS scenario_results_scenario_user ON scenario_results ("scenarioId", "userId")');
    await db.query('CREATE INDEX IF NOT EXISTS scenario_results_user ON scenario_results ("userId")');
    await db.query('CREATE INDEX IF NOT EXISTS scenario_results_async ON scenario_results ("asyncId")');
};

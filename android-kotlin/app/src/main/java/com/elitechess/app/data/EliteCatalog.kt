package com.elitechess.app.data

object EliteCatalog {
    const val LEARN_TO_PLAY_FEN = "4k3/8/8/8/3Q4/8/8/4K3 w - - 0 1"

    val learnToPlayArrows = listOf(
        BoardArrow("d4", "d8", 0xFF22D3EE),
        BoardArrow("d4", "d1", 0xFF22D3EE),
        BoardArrow("d4", "a4", 0xFF22D3EE),
        BoardArrow("d4", "h4", 0xFF22D3EE),
        BoardArrow("d4", "a7", 0xFF22D3EE),
        BoardArrow("d4", "h8", 0xFF22D3EE),
        BoardArrow("d4", "a1", 0xFF22D3EE),
        BoardArrow("d4", "g1", 0xFF22D3EE)
    )

    val boardThemes = listOf(
        BoardTheme(
            id = "theme-rose-crimson",
            name = "Rose Crimson",
            lightHex = 0xFFF5EFF0,
            darkHex = 0xFFAD303C,
            borderHex = 0xFF9E2834,
            coordLightHex = 0xFF8C2530,
            coordDarkHex = 0xFFF5EFF0,
            cost = 0,
            description = "Signature EliteChess deep rose-pink and warm cream board."
        ),
        BoardTheme(
            id = "theme-obsidian-gold",
            name = "Obsidian & Gold",
            lightHex = 0xFFDEC38B,
            darkHex = 0xFF1E1D24,
            borderHex = 0xFFB89240,
            coordLightHex = 0xFF1E1D24,
            coordDarkHex = 0xFFDEC38B,
            cost = 800,
            description = "Matte dark charcoal paired with warm champagne gold."
        ),
        BoardTheme(
            id = "theme-royal-emerald",
            name = "Royal Emerald",
            lightHex = 0xFFE6ECE2,
            darkHex = 0xFF1B5636,
            borderHex = 0xFF154229,
            coordLightHex = 0xFF1B5636,
            coordDarkHex = 0xFFE6ECE2,
            cost = 1200,
            description = "Classic club emerald felt with crisp off-white squares."
        ),
        BoardTheme(
            id = "theme-classic-walnut",
            name = "Classic Walnut",
            lightHex = 0xFFF0D9B5,
            darkHex = 0xFFA67852,
            borderHex = 0xFF7D583A,
            coordLightHex = 0xFF633F24,
            coordDarkHex = 0xFFF5EFE3,
            cost = 1500,
            description = "Warm tournament walnut timber and ivory grain tone."
        ),
        BoardTheme(
            id = "theme-sapphire-ocean",
            name = "Sapphire Slate",
            lightHex = 0xFFDCEAF5,
            darkHex = 0xFF234B7A,
            borderHex = 0xFF1B3A5E,
            coordLightHex = 0xFF1B3A5E,
            coordDarkHex = 0xFFDCEAF5,
            cost = 2000,
            description = "Focused tournament sapphire squares for long sessions."
        )
    )

    val courses = listOf(
        CourseItem(
            id = "italian-game",
            category = CourseCategory.OPENINGS_WHITE,
            title = "Italian Game",
            subtitle = "Rapid development targeting f7",
            totalExercises = 65,
            fen = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
            sampleMoves = listOf("e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d4"),
            lessonTip = "Control the center with e4 and d4 while aiming your bishop straight at f7."
        ),
        CourseItem(
            id = "ruy-lopez",
            category = CourseCategory.OPENINGS_WHITE,
            title = "Ruy Lopez",
            subtitle = "Classical pressure on e5",
            totalExercises = 44,
            fen = "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
            sampleMoves = listOf("e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O"),
            lessonTip = "Threatening the c6 knight undermines the defender of Black's e5 pawn.",
            crop = BoardCrop(colStart = 1, rowStart = 2, size = 5)
        ),
        CourseItem(
            id = "london-system",
            category = CourseCategory.OPENINGS_WHITE,
            title = "London System",
            subtitle = "Solid pyramid structure",
            totalExercises = 38,
            fen = "rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/5N2/PPP1PPPP/RN1QKB1R b KQkq - 3 3",
            sampleMoves = listOf("d4", "d5", "Bf4", "Nf6", "e3", "e6", "Nf3", "Bd6", "Bg3"),
            lessonTip = "Develop your dark-squared bishop before locking in e3."
        ),
        CourseItem(
            id = "queens-gambit",
            category = CourseCategory.OPENINGS_WHITE,
            title = "Queen's Gambit",
            subtitle = "Fight for central space",
            totalExercises = 52,
            fen = "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2",
            sampleMoves = listOf("d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5", "Be7", "e3"),
            lessonTip = "Offering the c4 flank pawn deflects d5 and opens central lines."
        ),
        CourseItem(
            id = "center-control",
            category = CourseCategory.FUNDAMENTALS,
            title = "Center Control",
            subtitle = "Occupy e4, d4, e5, d5",
            totalExercises = 24,
            fen = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
            sampleMoves = listOf("e4", "e5", "Nf3", "Nc6", "d4", "exd4", "Nxd4"),
            lessonTip = "Central pieces reach more squares and swing cleanly to either flank."
        ),
        CourseItem(
            id = "knight-forks",
            category = CourseCategory.FUNDAMENTALS,
            title = "Knight Forks",
            subtitle = "Double attacks for wins",
            totalExercises = 30,
            fen = "r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1",
            sampleMoves = listOf("Nc7+", "Kd7", "Nxa8"),
            lessonTip = "Scan squares where a knight check simultaneously hits rook or queen."
        ),
        CourseItem(
            id = "sicilian",
            category = CourseCategory.OPENINGS_BLACK,
            title = "Sicilian Defense",
            subtitle = "Asymmetric counterplay",
            totalExercises = 58,
            fen = "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2",
            sampleMoves = listOf("e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6"),
            lessonTip = "Trading the c-pawn for White's d-pawn grants an extra center pawn."
        ),
        CourseItem(
            id = "caro-kann",
            category = CourseCategory.OPENINGS_BLACK,
            title = "Caro-Kann Defense",
            subtitle = "Resilient d5 challenge",
            totalExercises = 41,
            fen = "rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3",
            sampleMoves = listOf("e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Bf5"),
            lessonTip = "Develop your light-squared bishop cleanly outside the pawn chain."
        ),
        CourseItem(
            id = "anti-sicilian",
            category = CourseCategory.COUNTERS,
            title = "vs. Sicilian Defense",
            subtitle = "Sidestep theory with Bb5 & c3",
            totalExercises = 34,
            fen = "rnbqkbnr/pp2pppp/3p4/1Bp5/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 3",
            sampleMoves = listOf("e4", "c5", "Nf3", "d6", "Bb5+", "Bd7", "O-O"),
            lessonTip = "Check on b5 early to disrupt Black's setup cleanly."
        ),
        CourseItem(
            id = "anti-scholars",
            category = CourseCategory.COUNTERS,
            title = "Stop Early Queen Attacks",
            subtitle = "Punish premature Qh5 raids",
            totalExercises = 22,
            fen = "r1bqkb1r/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
            sampleMoves = listOf("e4", "e5", "Qh5", "Nc6", "Bc4", "g6", "Qf3", "Nf6"),
            lessonTip = "Defend e5 with Nc6 first, then kick the queen with g6 and Nf6."
        )
    )

    val courseUnits = listOf(
        CourseUnit(
            id = "unit-1",
            chapterLabel = "Chapter 1, Unit 1",
            title = "Move the pieces",
            nodes = listOf(
                PathNode(
                    id = "node-rook",
                    unitId = "unit-1",
                    title = "The rook",
                    reward = 35,
                    exercises = 6,
                    offset = -1,
                    steps = listOf(
                        LessonStep(
                            id = "r-1",
                            title = "Observe the moves",
                            mood = CoachMood.CALM,
                            text = "Meet the rook. It controls entire ranks and files cleanly in straight lines.",
                            highlight = "rook",
                            fen = "8/8/8/8/4R3/8/8/8 w - - 0 1"
                        ),
                        LessonStep(
                            id = "r-2",
                            title = "Observe the moves",
                            mood = CoachMood.THINKING,
                            text = "The open rings mark every square the rook can strike along the e-file and 4th rank.",
                            highlight = "e-file and 4th rank",
                            fen = "8/8/8/8/4R3/8/8/8 w - - 0 1",
                            openRings = listOf("e8", "e7", "e6", "e5", "e3", "e2", "e1", "a4", "b4", "c4", "d4", "f4", "g4", "h4"),
                            highlightSquares = listOf("e4")
                        ),
                        LessonStep(
                            id = "r-3",
                            title = "Back-rank strike",
                            mood = CoachMood.HAPPY,
                            text = "Slide the rook up an open file to deliver an unstoppable back-rank checkmate.",
                            highlight = "checkmate",
                            fen = "7k/6pp/5K2/8/4R3/8/8/8 w - - 0 1",
                            arrows = listOf(BoardArrow("e4", "e8", 0xFF22C55E)),
                            ctaLabel = "Finish Lesson"
                        )
                    )
                ),
                PathNode(
                    id = "node-bishop",
                    unitId = "unit-1",
                    title = "The bishop",
                    reward = 35,
                    exercises = 6,
                    offset = 0,
                    steps = listOf(
                        LessonStep(
                            id = "b-1",
                            title = "Long diagonals",
                            mood = CoachMood.CALM,
                            text = "The bishop slices across diagonals. Keep it active outside your pawn chain.",
                            highlight = "diagonals",
                            fen = "8/8/8/8/3B4/8/8/8 w - - 0 1",
                            openRings = listOf("a7", "b6", "c5", "e3", "f2", "g1", "a1", "b2", "c3", "e5", "f6", "g7", "h8"),
                            highlightSquares = listOf("d4")
                        ),
                        LessonStep(
                            id = "b-2",
                            title = "Aim at f7",
                            mood = CoachMood.HAPPY,
                            text = "In the Italian Game, your bishop pressures the weakest square: f7.",
                            highlight = "f7",
                            fen = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
                            arrows = listOf(BoardArrow("c4", "f7", 0xFFEAB308)),
                            ctaLabel = "Finish Lesson"
                        )
                    )
                ),
                PathNode(
                    id = "node-queen",
                    unitId = "unit-1",
                    title = "The queen",
                    reward = 40,
                    exercises = 7,
                    offset = -1,
                    steps = listOf(
                        LessonStep(
                            id = "q-1",
                            title = "Combined power",
                            mood = CoachMood.CALM,
                            text = "The queen combines rook and bishop power. Keep her safe early, then strike.",
                            highlight = "rook and bishop",
                            fen = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
                            arrows = listOf(
                                BoardArrow("h5", "f7", 0xFF22C55E),
                                BoardArrow("c4", "f7", 0xFFEAB308)
                            ),
                            highlightSquares = listOf("f7"),
                            ctaLabel = "Finish Lesson"
                        )
                    )
                ),
                PathNode(
                    id = "node-knight",
                    unitId = "unit-1",
                    title = "The knight",
                    reward = 40,
                    exercises = 8,
                    offset = 0,
                    steps = listOf(
                        LessonStep(
                            id = "n-1",
                            title = "Jump in an L",
                            mood = CoachMood.THINKING,
                            text = "Knights leap over pieces in an L-shape: two squares forward, one to the side.",
                            highlight = "L-shape",
                            fen = "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 1 2",
                            arrows = listOf(BoardArrow("f3", "e5", 0xFF22C55E, isKnight = true)),
                            highlightSquares = listOf("f3", "e5"),
                            ctaLabel = "Finish Lesson"
                        )
                    )
                )
            )
        ),
        CourseUnit(
            id = "unit-2",
            chapterLabel = "Chapter 1, Unit 2",
            title = "Capture & Tactics",
            nodes = listOf(
                PathNode(
                    id = "node-fork",
                    unitId = "unit-2",
                    title = "Knight forks",
                    reward = 50,
                    exercises = 9,
                    offset = 0,
                    steps = listOf(
                        LessonStep(
                            id = "fk-1",
                            title = "Double attack",
                            mood = CoachMood.HAPPY,
                            text = "One knight jump hits both king and rook. Forks win material fast.",
                            highlight = "king and rook",
                            fen = "r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1",
                            arrows = listOf(
                                BoardArrow("b5", "c7", 0xFF22C55E, isKnight = true),
                                BoardArrow("c7", "e8", 0xFFE05A68, isKnight = true),
                                BoardArrow("c7", "a8", 0xFFEAB308, isKnight = true)
                            ),
                            highlightSquares = listOf("c7"),
                            ctaLabel = "Complete Unit"
                        )
                    )
                )
            )
        )
    )

    val bots = listOf(
        BotProfile("sunil_pandey", "sunil_pandey", "Sunil", 890, "Compact", "Keeps the center compact and tests simple tactics.", "Class D", 0.65),
        BotProfile("pooja_gupta", "pooja_gupta", "Pooja", 950, "Tactical", "Enjoys tactical puzzles and fast rapid games.", "Class D", 0.52),
        BotProfile("suresh_sharma", "suresh_sharma", "Suresh", 1120, "Classical", "Enjoys classical endgames and steady play.", "Class D", 0.36),
        BotProfile("aman_yadav", "aman_yadav", "Aman", 1340, "Rapid", "Fast piece development and early castling.", "Class C", 0.22),
        BotProfile("gautam_verma", "gautam_verma", "Gautam", 1450, "Positional", "Calm defense and precise knight outposts.", "Class B", 0.14),
        BotProfile("vikram_patel", "vikram_patel", "Vikram", 1720, "Squeeze", "Patient bishop fianchetto and endgame squeeze.", "Class A", 0.08),
        BotProfile("arjun_mehta", "arjun_mehta", "Arjun", 1880, "Sharp", "Calculates sharp variations and active play.", "Class A", 0.04),
        BotProfile("mohit_joshi", "mohit_joshi", "Mohit", 1950, "Master", "Deep opening preparation and tactical foresight.", "Elite", 0.0)
    )

    val puzzles = listOf(
        PuzzleItem("puz-back-rank", "Back-Rank Strike", "Mate in 1", 780, "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", "Rd8#", "Black's pawns trap the king on the 8th rank.", 35),
        PuzzleItem("puz-royal-fork", "Royal Knight Fork", "Tactic", 940, "r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1", "Nc7+", "Jump your knight to hit both the king and the rook.", 45),
        PuzzleItem("puz-queen-mate", "Corridor Finish", "Mate in 1", 860, "6k1/5ppp/8/8/8/8/5PPP/4Q1K1 w - - 0 1", "Qe8#", "Slide the queen straight up the e-file.", 40),
        PuzzleItem("puz-scholars", "F7 Battery Finale", "Mate in 1", 720, "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "Qxf7#", "Your bishop on c4 guards the f7 square.", 30),
        PuzzleItem("puz-a-file-mate", "Edge File Mate", "Mate in 1", 810, "7k/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "Ra8#", "Use the open a-file for an instant back-rank checkmate.", 35),
        PuzzleItem("puz-capture-mate", "Back-Rank Deflection", "Mate in 1", 990, "3r2k1/5ppp/8/8/8/8/3Q1PPP/6K1 w - - 0 1", "Qxd8#", "Capture the undefended rook directly on d8.", 50)
    )

    val clubDirectory = listOf(
        FriendEntry("arjun_mehta", "Class B", 14, 2480),
        FriendEntry("pooja_gupta", "Class C", 9, 1710),
        FriendEntry("vikram_patel", "Class A", 22, 3190),
        FriendEntry("aman_yadav", "Class C", 5, 1520),
        FriendEntry("ananya_roy", "Class B", 11, 2140),
        FriendEntry("rohit_sharma", "Class C", 3, 1190)
    )

    val initialChatMessages = listOf(
        ChatMessage("m1", "global", "arjun_mehta", "Class A", "Anyone warming up for the Sunday Promotion Cup? Playing Italian lines today.", "21:08"),
        ChatMessage("m2", "global", "pooja_gupta", "Class D", "Just hit a 6-day puzzle streak. That back-rank drill really helped.", "21:11"),
        ChatMessage("m3", "global", "vikram_patel", "Class A", "Drop your friend link if you want a 3+2 rapid set.", "21:14"),
        ChatMessage("m4", "Class C", "aman_yadav", "Class C", "Who else struggles against the Caro-Kann Advance?", "20:41"),
        ChatMessage("m5", "Openings", "gautam_verma", "Class B", "Solid London vs KID analysis tonight after the 9 PM arena.", "20:19")
    )

    val sundayStandings = listOf(
        TournamentStanding(1, "mohit_joshi", "Elite", 1950, 24, 8),
        TournamentStanding(2, "arjun_mehta", "Class A", 1880, 21, 7),
        TournamentStanding(3, "vikram_patel", "Class A", 1720, 18, 6),
        TournamentStanding(4, "gautam_verma", "Class B", 1450, 15, 5),
        TournamentStanding(5, "aman_yadav", "Class C", 1340, 12, 4),
        TournamentStanding(6, "suresh_sharma", "Class D", 1120, 9, 3)
    )

    val initialEmpireTiles = listOf(
        EmpireTile("pawn-barracks", "Pawn Courtyard", 2, 14, 300, "Boosts passive hourly points from completed rapid games."),
        EmpireTile("knight-academy", "Knight Academy", 1, 22, 520, "Multiplies daily puzzle streak bonuses."),
        EmpireTile("bishop-archive", "Opening Archive", 1, 18, 440, "Increases rewards earned from Academy course drills."),
        EmpireTile("rook-citadel", "Sunday Citadel", 0, 36, 850, "Unlocks higher hourly Class Promotion payout boosts.")
    )

    val defaultMatches = listOf(
        RecentMatch("rm-1", "aman_yadav", "win", 31, 65, "2h ago"),
        RecentMatch("rm-2", "gautam_verma", "draw", 44, 30, "Yesterday"),
        RecentMatch("rm-3", "suresh_sharma", "win", 27, 55, "2d ago")
    )

    const val TOKENS_SNIPPET = """// EliteChess Native Tokens
bgCanvas = #0B0B0E
bgSurface = #131317
bgElevated = #1A1A20
bgNav = #0F0F13
rosePrimary = #AD303C
roseLight = #B63643
roseAccent = #F06B78
blushHeader = #F5D8DC
boardLight = #F5EFF0
boardDark = #AD303C"""
}

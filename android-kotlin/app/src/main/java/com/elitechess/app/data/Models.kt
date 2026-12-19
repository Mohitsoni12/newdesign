package com.elitechess.app.data

import androidx.compose.ui.graphics.Color
import kotlinx.serialization.Serializable

@Serializable
enum class NavTab(val label: String) {
    COURSES("Courses"),
    TRAIN("Train"),
    HOME("Home"),
    CHAT("Chat"),
    TOURNAMENT("Tournament")
}

@Serializable
enum class PieceSetId {
    ELITE_NATIVE,
    CLASSIC_VECTOR
}

@Serializable
enum class CoachMood {
    CALM,
    THINKING,
    HAPPY,
    COACH
}

@Serializable
enum class CourseCategory(val title: String) {
    OPENINGS_WHITE("Openings - White"),
    FUNDAMENTALS("Fundamentals"),
    OPENINGS_BLACK("Openings - Black"),
    COUNTERS("Counters")
}

@Serializable
data class BoardTheme(
    val id: String,
    val name: String,
    val lightHex: Long,
    val darkHex: Long,
    val borderHex: Long,
    val coordLightHex: Long,
    val coordDarkHex: Long,
    val cost: Int,
    val description: String
) {
    val lightSquare: Color get() = Color(lightHex)
    val darkSquare: Color get() = Color(darkHex)
    val borderColor: Color get() = Color(borderHex)
    val coordLight: Color get() = Color(coordLightHex)
    val coordDark: Color get() = Color(coordDarkHex)
}

@Serializable
data class BoardArrow(
    val from: String,
    val to: String,
    val colorHex: Long = 0xFF22C55E,
    val isKnight: Boolean = false
)

@Serializable
data class BoardCrop(
    val colStart: Int,
    val rowStart: Int,
    val size: Int
)

@Serializable
data class CourseItem(
    val id: String,
    val category: CourseCategory,
    val title: String,
    val subtitle: String,
    val totalExercises: Int,
    val fen: String,
    val sampleMoves: List<String>,
    val lessonTip: String,
    val crop: BoardCrop? = null
)

@Serializable
data class LessonStep(
    val id: String,
    val title: String,
    val mood: CoachMood,
    val text: String,
    val highlight: String? = null,
    val fen: String,
    val openRings: List<String> = emptyList(),
    val highlightSquares: List<String> = emptyList(),
    val arrows: List<BoardArrow> = emptyList(),
    val ctaLabel: String = "Continue"
)

@Serializable
data class PathNode(
    val id: String,
    val unitId: String,
    val title: String,
    val reward: Int,
    val exercises: Int,
    val offset: Int, // -1, 0, 1
    val steps: List<LessonStep>
)

@Serializable
data class CourseUnit(
    val id: String,
    val chapterLabel: String,
    val title: String,
    val nodes: List<PathNode>
)

@Serializable
data class BotProfile(
    val id: String,
    val username: String,
    val displayName: String,
    val rating: Int,
    val style: String,
    val bio: String,
    val tier: String,
    val blunderRate: Double
)

@Serializable
data class PuzzleItem(
    val id: String,
    val title: String,
    val theme: String,
    val rating: Int,
    val fen: String,
    val solutionSan: String,
    val hint: String,
    val reward: Int
)

@Serializable
data class ChatMessage(
    val id: String,
    val room: String,
    val sender: String,
    val senderClass: String,
    val text: String,
    val time: String,
    val isOwn: Boolean = false
)

@Serializable
data class TournamentStanding(
    val rank: Int,
    val player: String,
    val tier: String,
    val rating: Int,
    val points: Int,
    val wins: Int
)

@Serializable
data class EmpireTile(
    val id: String,
    val name: String,
    val level: Int,
    val baseRate: Int,
    val upgradeCost: Int,
    val description: String
)

@Serializable
data class FriendEntry(
    val username: String,
    val playerClass: String,
    val streak: Int,
    val score: Int
)

@Serializable
data class RecentMatch(
    val id: String,
    val opponent: String,
    val result: String, // "win", "loss", "draw"
    val moves: Int,
    val reward: Int,
    val whenLabel: String
)

@Serializable
data class AvatarConfig(
    val isFemale: Boolean = false,
    val skinHex: Long = 0xFFF3C9AE,
    val faceShape: Int = 0,
    val bodyStyle: Int = 1,
    val eyeHex: Long = 0xFF2B2427,
    val expression: Int = 0,
    val hairHex: Long = 0xFF222126,
    val hairStyle: Int = 0,
    val facialHair: Int = 0,
    val glassesStyle: Int = 0,
    val glassesHex: Long = 0xFF232227,
    val headwearStyle: Int = 0,
    val headwearHex: Long = 0xFFAD303C,
    val clothesStyle: Int = 1,
    val clothesHex: Long = 0xFFC93D4C,
    val bgHex: Long = 0xFFF5D8DC
)

@Serializable
data class AppState(
    val username: String = "eliteplayer",
    val avatarConfig: AvatarConfig = AvatarConfig(),
    val playerClass: String = "Class C",
    val balance: Int = 1850,
    val streak: Int = 6,
    val activeThemeId: String = "theme-rose-crimson",
    val pieceSet: PieceSetId = PieceSetId.ELITE_NATIVE,
    val unlockedThemeIds: List<String> = listOf("theme-rose-crimson"),
    val courseProgress: Map<String, Int> = mapOf(
        "italian-game" to 8,
        "ruy-lopez" to 4,
        "center-control" to 6,
        "sicilian" to 3
    ),
    val completedNodeIds: List<String> = emptyList(),
    val solvedPuzzleIds: List<String> = listOf("puz-scholars"),
    val empireTiles: List<EmpireTile> = EliteCatalog.initialEmpireTiles,
    val friends: List<FriendEntry> = emptyList(),
    val equippedBadges: List<String> = emptyList(),
    val tournamentRegistered: Boolean = false,
    val soundEnabled: Boolean = true,
    val blockedUsers: List<String> = emptyList(),
    val chatMessages: List<ChatMessage> = EliteCatalog.initialChatMessages,
    val recentMatches: List<RecentMatch> = EliteCatalog.defaultMatches
)

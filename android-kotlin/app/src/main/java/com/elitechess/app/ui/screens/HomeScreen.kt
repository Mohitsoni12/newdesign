package com.elitechess.app.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowForward
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.filled.RadioButtonUnchecked
import androidx.compose.material.icons.filled.SportsEsports
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.elitechess.app.R
import com.elitechess.app.data.AppState
import com.elitechess.app.data.BoardTheme
import com.elitechess.app.data.CoachMood
import com.elitechess.app.data.EliteCatalog
import com.elitechess.app.data.NavTab
import com.elitechess.app.ui.components.BeveledButton
import com.elitechess.app.ui.components.ButtonTone
import com.elitechess.app.ui.components.CardSurface
import com.elitechess.app.ui.components.ChessBoardView
import com.elitechess.app.ui.components.ChibiCoach
import com.elitechess.app.ui.components.SectionTitle
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors
import com.elitechess.app.ui.theme.MonoFont

@Composable
fun HomeScreen(
    state: AppState,
    theme: BoardTheme,
    onPlayQuick: () -> Unit,
    onNavigate: (NavTab) -> Unit,
    onOpenStore: () -> Unit,
    onOpenEmpire: () -> Unit,
    onOpenProfile: () -> Unit
) {
    val weekDays = listOf("S", "M", "T", "W", "T", "F", "S")
    val lessonsDone = minOf(2, state.completedNodeIds.size)
    val puzzlesDone = minOf(3, state.solvedPuzzleIds.size)
    val gamesDone = minOf(1, state.recentMatches.count { it.whenLabel == "Just now" })

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        // Coach greeting + primary CTAs
        item {
            CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 24.dp) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    ChibiCoach(
                        mood = CoachMood.COACH,
                        text = "Ready to climb past ${state.playerClass}? Finish today's 3-step routine to stay sharp before Sunday.",
                        highlight = "3-step routine"
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        BeveledButton(
                            onClick = onPlayQuick,
                            tone = ButtonTone.ROSE,
                            modifier = Modifier.weight(1f)
                        ) {
                            Icon(Icons.Default.SportsEsports, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Play Now", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Color.White)
                        }
                        BeveledButton(
                            onClick = { onNavigate(NavTab.COURSES) },
                            tone = ButtonTone.DARK,
                            modifier = Modifier.weight(1f)
                        ) {
                            Text("Resume", fontWeight = FontWeight.SemiBold, fontSize = 13.sp, color = Color.White)
                            Spacer(Modifier.width(4.dp))
                            Icon(Icons.Default.ArrowForward, contentDescription = null, tint = Color.White, modifier = Modifier.size(15.dp))
                        }
                        BeveledButton(onClick = onOpenProfile, tone = ButtonTone.DARK) {
                            Icon(Icons.Default.QrCode, contentDescription = "Invite", tint = Color.White, modifier = Modifier.size(18.dp))
                        }
                    }
                }
            }
        }

        // 7-day Streak card
        item {
            CardSurface(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onOpenProfile() },
                cornerRadius = 22.dp
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Image(
                            painter = painterResource(id = R.drawable.icon_flame),
                            contentDescription = null,
                            modifier = Modifier.size(44.dp)
                        )
                        Spacer(Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "${state.streak} day streak",
                                fontFamily = DisplayFont,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 18.sp,
                                color = Color.White
                            )
                            Text(
                                text = "${state.playerClass} · Rating 1240",
                                fontSize = 12.sp,
                                color = EliteColors.TextSecondary
                            )
                        }
                        Icon(Icons.Default.ChevronRight, contentDescription = null, tint = EliteColors.TextMuted)
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        weekDays.forEachIndexed { idx, d ->
                            val checked = idx < minOf(7, state.streak)
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(5.dp)
                            ) {
                                Text(d, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = EliteColors.TextMuted)
                                Box(
                                    modifier = Modifier
                                        .size(28.dp)
                                        .clip(CircleShape)
                                        .background(if (checked) EliteColors.RosePrimary else Color(0xFF1D1C24))
                                        .border(1.dp, if (checked) EliteColors.RoseBorderActive else Color(0xFF2C2A34), CircleShape),
                                    contentAlignment = Alignment.Center
                                ) {
                                    if (checked) {
                                        Icon(Icons.Default.Check, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Today's Plan quests
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                val quests: List<Triple<String, String, Pair<Int, () -> Unit>>> = listOf(
                    Triple("Learn Fundamentals", "$lessonsDone/2 drills · +40", Pair(R.drawable.icon_courses, { onNavigate(NavTab.COURSES) })),
                    Triple("Solve Daily Tactics", "$puzzlesDone/3 puzzles · +35", Pair(R.drawable.icon_puzzle, { onNavigate(NavTab.TRAIN) })),
                    Triple("Play a Rapid Match", "$gamesDone/1 game · +60", Pair(R.drawable.badge_counters, onPlayQuick))
                )
                SectionTitle("Today's Plan")
                quests.forEach { (title, sub, pair) ->
                    val (iconRes, action) = pair
                    val done = sub.startsWith("2/2") || sub.startsWith("3/3") || sub.startsWith("1/1")
                    CardSurface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { action() },
                        cornerRadius = 18.dp,
                        bgColor = if (done) Color(0xFF121D16) else EliteColors.BgSurface,
                        borderColor = if (done) EliteColors.SuccessBorder else EliteColors.BorderSubtle
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Image(painter = painterResource(id = iconRes), contentDescription = null, modifier = Modifier.size(40.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(title, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color.White)
                                Text(sub, fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.TextSecondary)
                            }
                            if (done) {
                                Icon(Icons.Default.CheckCircle, contentDescription = null, tint = EliteColors.Success)
                            } else {
                                Text("Go →", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = EliteColors.RoseAccent)
                            }
                        }
                    }
                }
            }
        }

        // Recommended Courses carousel (NO Elo pills!)
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                SectionTitle("Recommended Courses") {
                    Text(
                        text = "View all →",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = EliteColors.RoseAccent,
                        modifier = Modifier.clickable { onNavigate(NavTab.COURSES) }
                    )
                }
                LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    item {
                        CardSurface(
                            modifier = Modifier
                                .width(176.dp)
                                .clickable { onNavigate(NavTab.COURSES) },
                            cornerRadius = 18.dp
                        ) {
                            Column {
                                ChessBoardView(
                                    fen = EliteCatalog.LEARN_TO_PLAY_FEN,
                                    theme = theme,
                                    pieceSet = state.pieceSet,
                                    arrows = EliteCatalog.learnToPlayArrows
                                )
                                Column(Modifier.padding(12.dp)) {
                                    Text("Learn to play", fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color.White, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    Text("${state.completedNodeIds.size * 10} / 90 exercises", fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.TextSecondary)
                                }
                            }
                        }
                    }
                    items(EliteCatalog.courses.take(3)) { course ->
                        CardSurface(
                            modifier = Modifier
                                .width(176.dp)
                                .clickable { onNavigate(NavTab.COURSES) },
                            cornerRadius = 18.dp
                        ) {
                            Column {
                                ChessBoardView(
                                    fen = course.fen,
                                    theme = theme,
                                    pieceSet = state.pieceSet,
                                    crop = course.crop
                                )
                                Column(Modifier.padding(12.dp)) {
                                    Text(course.title, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color.White, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    Text("${state.courseProgress[course.id] ?: 0} / ${course.totalExercises} exercises", fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.TextSecondary)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Quick access 2x2 tiles
        item {
            val tiles: List<Triple<String, String, Pair<Int, () -> Unit>>> = listOf(
                Triple("Daily Puzzle", "Mate in 1 · +35", Pair(R.drawable.icon_puzzle, { onNavigate(NavTab.TRAIN) })),
                Triple("Chess Empire", "${state.balance} \$CHESS", Pair(R.drawable.icon_home, onOpenEmpire)),
                Triple("Royal Store", theme.name, Pair(R.drawable.badge_openings_white, onOpenStore)),
                Triple("Sunday Cup", "Sun 19:00", Pair(R.drawable.icon_trophy, { onNavigate(NavTab.TOURNAMENT) }))
            )
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                for (rowIdx in 0..1) {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        for (colIdx in 0..1) {
                            val (title, sub, pair) = tiles[rowIdx * 2 + colIdx]
                            CardSurface(
                                modifier = Modifier
                                    .weight(1f)
                                    .clickable { pair.second() },
                                cornerRadius = 16.dp
                            ) {
                                Row(
                                    modifier = Modifier.padding(12.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    Image(painter = painterResource(id = pair.first), contentDescription = null, modifier = Modifier.size(36.dp))
                                    Column(Modifier.weight(1f)) {
                                        Text(title, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Color.White, maxLines = 1)
                                        Text(sub, fontFamily = MonoFont, fontSize = 10.sp, color = EliteColors.TextMuted, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Getting Started Checklist
        item {
            val checks: List<Triple<String, Boolean, () -> Unit>> = listOf(
                Triple("First rapid game", state.recentMatches.isNotEmpty(), onPlayQuick),
                Triple("First lesson drill", state.completedNodeIds.isNotEmpty(), { onNavigate(NavTab.COURSES) }),
                Triple("Daily puzzle solved", state.solvedPuzzleIds.isNotEmpty(), { onNavigate(NavTab.TRAIN) }),
                Triple("Customize board", state.activeThemeId != "theme-rose-crimson", onOpenStore)
            )
            CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 18.dp) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Getting Started", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                    checks.forEach { (label, done, act) ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(EliteColors.BgInset)
                                .border(1.dp, Color(0xFF282730), RoundedCornerShape(12.dp))
                                .clickable { act() }
                                .padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Icon(
                                    imageVector = if (done) Icons.Default.CheckCircle else Icons.Default.RadioButtonUnchecked,
                                    contentDescription = null,
                                    tint = if (done) EliteColors.Success else EliteColors.TextMuted,
                                    modifier = Modifier.size(16.dp)
                                )
                                Text(
                                    text = label,
                                    fontSize = 12.sp,
                                    color = if (done) EliteColors.TextMuted else EliteColors.TextPrimary,
                                    textDecoration = if (done) TextDecoration.LineThrough else TextDecoration.None
                                )
                            }
                            Icon(Icons.Default.ChevronRight, contentDescription = null, tint = EliteColors.TextMuted, modifier = Modifier.size(15.dp))
                        }
                    }
                }
            }
        }

        // Recent Games
        item {
            CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 18.dp) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    SectionTitle("Recent Games")
                    state.recentMatches.take(5).forEach { m ->
                        val badgeBg = when (m.result) {
                            "win" -> EliteColors.SuccessDark
                            "draw" -> Color(0xFF26252E)
                            else -> EliteColors.DangerDark
                        }
                        val badgeFg = when (m.result) {
                            "win" -> EliteColors.Success
                            "draw" -> EliteColors.TextSecondary
                            else -> EliteColors.Danger
                        }
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(EliteColors.BgInset)
                                .border(1.dp, Color(0xFF282730), RoundedCornerShape(12.dp))
                                .padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text("vs ${m.opponent}", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Color.White)
                                Text("${m.moves} moves · ${m.whenLabel}", fontSize = 11.sp, color = EliteColors.TextMuted)
                            }
                            Text("+${m.reward}", fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.TextSecondary, modifier = Modifier.padding(end = 8.dp))
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(6.dp))
                                    .background(badgeBg)
                                    .padding(horizontal = 8.dp, vertical = 3.dp)
                            ) {
                                Text(m.result.replaceFirstChar { it.uppercase() }, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = badgeFg)
                            }
                        }
                    }
                }
            }
        }
    }
}

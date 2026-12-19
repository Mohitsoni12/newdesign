package com.elitechess.app.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.elitechess.app.data.AppState
import com.elitechess.app.data.BoardTheme
import com.elitechess.app.data.CourseCategory
import com.elitechess.app.data.EliteCatalog
import com.elitechess.app.ui.components.CardSurface
import com.elitechess.app.ui.components.ChessBoardView
import com.elitechess.app.ui.components.SpriteResources
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors
import com.elitechess.app.ui.theme.MonoFont

@Composable
fun CoursesScreen(
    state: AppState,
    theme: BoardTheme,
    onCompleteNode: (String, Int) -> Unit,
    onResetPath: () -> Unit
) {
    var showPathModal by remember { mutableStateOf(false) }

    val orderedCategories = listOf(
        CourseCategory.OPENINGS_WHITE,
        CourseCategory.FUNDAMENTALS,
        CourseCategory.OPENINGS_BLACK,
        CourseCategory.COUNTERS
    )

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(22.dp)
    ) {
        item {
            Text(
                text = "Courses",
                fontFamily = DisplayFont,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 26.sp,
                color = Color.White
            )
        }

        orderedCategories.forEach { category ->
            val itemsInCat = EliteCatalog.courses.filter { it.category == category }
            item {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = category.title,
                            fontFamily = DisplayFont,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 20.sp,
                            color = Color.White
                        )
                        Image(
                            painter = painterResource(id = SpriteResources.courseBadge(category)),
                            contentDescription = null,
                            modifier = Modifier.size(40.dp)
                        )
                    }

                    // Fundamentals starts with the signature Learn to play card
                    if (category == CourseCategory.FUNDAMENTALS) {
                        val done = state.completedNodeIds.size
                        val totalNodes = EliteCatalog.courseUnits.sumOf { it.nodes.size }
                        val pct = if (totalNodes == 0) 0f else (done.toFloat() / totalNodes).coerceIn(0f, 1f)
                        CardSurface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { showPathModal = true },
                            cornerRadius = 20.dp
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                horizontalArrangement = Arrangement.spacedBy(14.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(104.dp)
                                        .clip(RoundedCornerShape(14.dp))
                                ) {
                                    ChessBoardView(
                                        fen = EliteCatalog.LEARN_TO_PLAY_FEN,
                                        theme = theme,
                                        pieceSet = state.pieceSet,
                                        arrows = EliteCatalog.learnToPlayArrows
                                    )
                                }
                                Column(
                                    modifier = Modifier.weight(1f),
                                    verticalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Text("Learn to play", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = Color.White)
                                    Text("Move pieces & master checkmates", fontSize = 12.sp, color = EliteColors.TextSecondary)
                                    Text("$done / $totalNodes units", fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.RoseAccent)
                                    Box(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(8.dp)
                                            .clip(RoundedCornerShape(4.dp))
                                            .background(Color(0xFF222129))
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .fillMaxHeight()
                                                .fillMaxWidth(maxOf(0.06f, pct))
                                                .clip(RoundedCornerShape(4.dp))
                                                .background(EliteColors.RoseBorderActive)
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // 2-column course cards (strictly NO Elo overlay pills)
                    val chunks = itemsInCat.chunked(2)
                    chunks.forEach { pair ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            pair.forEach { course ->
                                val prog = state.courseProgress[course.id] ?: 0
                                val pct = (prog.toFloat() / course.totalExercises).coerceIn(0.04f, 1f)
                                CardSurface(
                                    modifier = Modifier
                                        .weight(1f)
                                        .clickable { showPathModal = true },
                                    cornerRadius = 18.dp
                                ) {
                                    Column {
                                        ChessBoardView(
                                            fen = course.fen,
                                            theme = theme,
                                            pieceSet = state.pieceSet,
                                            crop = course.crop
                                        )
                                        Column(
                                            modifier = Modifier.padding(12.dp),
                                            verticalArrangement = Arrangement.spacedBy(6.dp)
                                        ) {
                                            Text(
                                                text = course.title,
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 14.sp,
                                                color = Color.White,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                text = "$prog / ${course.totalExercises} exercises",
                                                fontFamily = MonoFont,
                                                fontSize = 11.sp,
                                                color = EliteColors.TextSecondary,
                                                maxLines = 1
                                            )
                                            Box(
                                                modifier = Modifier
                                                    .fillMaxWidth()
                                                    .height(7.dp)
                                                    .clip(RoundedCornerShape(4.dp))
                                                    .background(Color(0xFF222129))
                                            ) {
                                                Box(
                                                    modifier = Modifier
                                                        .fillMaxHeight()
                                                        .fillMaxWidth(pct)
                                                        .clip(RoundedCornerShape(4.dp))
                                                        .background(EliteColors.RoseBorderActive)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                            if (pair.size == 1) {
                                Box(Modifier.weight(1f))
                            }
                        }
                    }
                }
            }
        }
    }

    if (showPathModal) {
        CoursePathModal(
            theme = theme,
            pieceSet = state.pieceSet,
            completedNodeIds = state.completedNodeIds,
            onCompleteNode = onCompleteNode,
            onResetPath = onResetPath,
            onClose = { showPathModal = false }
        )
    }
}

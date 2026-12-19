package com.elitechess.app.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.elitechess.app.R
import com.elitechess.app.data.AppState
import com.elitechess.app.data.EliteCatalog
import com.elitechess.app.ui.components.BeveledButton
import com.elitechess.app.ui.components.ButtonTone
import com.elitechess.app.ui.components.CardSurface
import com.elitechess.app.ui.components.SectionTitle
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors
import com.elitechess.app.ui.theme.MonoFont

@Composable
fun TournamentScreen(
    state: AppState,
    onToggleRegister: () -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            CardSurface(
                modifier = Modifier.fillMaxWidth(),
                cornerRadius = 24.dp,
                bgColor = EliteColors.RoseSelectedCard,
                borderColor = EliteColors.RoseBorderActive
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Image(painter = painterResource(id = R.drawable.icon_trophy), contentDescription = null, modifier = Modifier.size(54.dp))
                        Column(Modifier.weight(1f)) {
                            Text("Sunday Promotion Cup", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                            Text("Starts Sun 19:00 · 5+0 Rapid Swiss", fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.RoseAccent)
                        }
                    }
                    Text(
                        "Finish top 3 in ${state.playerClass} to earn promotion points and unlock exclusive board rewards.",
                        fontSize = 13.sp,
                        color = EliteColors.TextSecondary
                    )
                    BeveledButton(
                        onClick = onToggleRegister,
                        tone = if (state.tournamentRegistered) ButtonTone.GREEN else ButtonTone.ROSE,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = if (state.tournamentRegistered) "Checked In ✓" else "Check In for Sunday Cup",
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 14.sp,
                            color = Color.White
                        )
                    }
                }
            }
        }

        item { SectionTitle("Division Standings") }

        items(EliteCatalog.sundayStandings) { row ->
            CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 16.dp) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(30.dp)
                            .clip(RoundedCornerShape(9.dp))
                            .background(if (row.rank <= 3) EliteColors.RosePrimary else EliteColors.BgElevated),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("#${row.rank}", fontFamily = MonoFont, fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color.White)
                    }
                    Column(Modifier.weight(1f)) {
                        Text(row.player, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color.White)
                        Text("${row.tier} · Rating ${row.rating}", fontSize = 11.sp, color = EliteColors.TextMuted)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text("${row.points} pts", fontFamily = MonoFont, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = EliteColors.RoseAccent)
                        Text("${row.wins} wins", fontSize = 10.sp, color = EliteColors.TextMuted)
                    }
                }
            }
        }
    }
}

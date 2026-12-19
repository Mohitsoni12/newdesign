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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Block
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Link
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Send
import androidx.compose.material.icons.filled.SentimentSatisfiedAlt
import androidx.compose.material.icons.filled.SportsEsports
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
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
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.elitechess.app.R
import com.elitechess.app.data.AppState
import com.elitechess.app.data.BotProfile
import com.elitechess.app.data.EliteCatalog
import com.elitechess.app.ui.components.AvatarRenderer
import com.elitechess.app.ui.components.BeveledButton
import com.elitechess.app.ui.components.ButtonTone
import com.elitechess.app.ui.components.CardSurface
import com.elitechess.app.ui.components.SpriteResources
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors
import com.elitechess.app.ui.theme.MonoFont

private data class LoungeMeta(
    val id: String,
    val label: String,
    val title: String,
    val badgeTier: String,
    val desc: String,
    val online: Int
)

private val LOUNGES = listOf(
    LoungeMeta("global", "Global", "Global Lounge", "Class D", "Open club lounge for all players.", 142),
    LoungeMeta("Class D", "Class D", "Class D Lounge", "Class D", "Public chat room open to all players.", 48),
    LoungeMeta("Class C", "Class C", "Class C Lounge", "Class C", "Tacticians & rising club competitors.", 36),
    LoungeMeta("Class B", "Class B", "Class B Lounge", "Class B", "Strong positional rapid grinders.", 24),
    LoungeMeta("Class A", "Class A", "Class A Lounge", "Class A", "High-rated academy contenders.", 15),
    LoungeMeta("Elite", "Elite", "Elite Grand Lounge", "Elite", "Top-seeded Sunday Cup grandmasters.", 8)
)

private val TIER_ORDER = listOf("Class D", "Class C", "Class B", "Class A", "Elite")

@Composable
fun ChatScreen(
    state: AppState,
    onSendMessage: (String, String) -> Unit,
    onBlockUser: (String) -> Unit,
    onAcceptChallenge: (BotProfile) -> Unit,
    onNotify: (String) -> Unit
) {
    val clipboard = LocalClipboardManager.current
    var activeRoom by remember { mutableStateOf("global") }
    var draft by remember { mutableStateOf("") }
    var showDetails by remember { mutableStateOf(false) }
    var showEmojis by remember { mutableStateOf(false) }

    val playerRankIndex = TIER_ORDER.indexOf(state.playerClass).coerceAtLeast(0)
    fun isLocked(roomId: String): Boolean {
        if (roomId == "global") return false
        val idx = TIER_ORDER.indexOf(roomId)
        return idx > playerRankIndex
    }

    val roomMeta = LOUNGES.find { it.id == activeRoom } ?: LOUNGES.first()
    val locked = isLocked(activeRoom)

    val visibleMessages = state.chatMessages.filter {
        it.room == activeRoom && it.sender !in state.blockedUsers
    }

    fun postChallenge() {
        if (locked) {
            onNotify("Promote to $activeRoom to post challenges here")
            return
        }
        onSendMessage(activeRoom, "⚔️ OPEN 1v1 CHALLENGE · 5+0 Rapid (${state.playerClass}) — Tap to accept duel!")
        showDetails = false
        onNotify("Public 1v1 challenge posted!")
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Lounge Top Header matching reference image in EliteChess Rose-Pink Dark theme
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clickable { showDetails = true }
                .padding(vertical = 2.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.weight(1f)
            ) {
                Box(
                    modifier = Modifier
                        .size(42.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0xFF1A1317))
                        .border(1.dp, EliteColors.RoseBorderActive.copy(alpha = 0.6f), RoundedCornerShape(14.dp))
                        .padding(3.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Image(
                        painter = painterResource(id = SpriteResources.rankBadge(roomMeta.badgeTier)),
                        contentDescription = roomMeta.title,
                        modifier = Modifier.fillMaxSize()
                    )
                }
                Column {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(roomMeta.title, fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = Color.White)
                        Icon(Icons.Default.ChevronRight, contentDescription = null, tint = EliteColors.TextMuted, modifier = Modifier.size(18.dp))
                    }
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                        Box(Modifier.size(7.dp).clip(CircleShape).background(Color(0xFF4ADE80)))
                        Text("${roomMeta.online} Online", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF4ADE80))
                        Text("· ${roomMeta.badgeTier}", fontSize = 11.sp, color = EliteColors.TextSecondary)
                    }
                }
            }

            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFF1A1419))
                    .border(1.dp, EliteColors.RoseBorderActive.copy(alpha = 0.55f), RoundedCornerShape(12.dp))
                    .clickable { showDetails = true }
                    .padding(horizontal = 10.dp, vertical = 8.dp)
            ) {
                Icon(Icons.Default.Info, contentDescription = "Channel Details", tint = EliteColors.RoseAccent, modifier = Modifier.size(18.dp))
            }
        }

        // Room Switcher with Nano-Banana Chibi Rank Badges
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(LOUNGES) { room ->
                val active = activeRoom == room.id
                val rLocked = isLocked(room.id)
                Row(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (active) EliteColors.RoseSoftBg else EliteColors.BgSurface)
                        .border(1.dp, if (active) EliteColors.RoseBorderActive else EliteColors.BorderSubtle, RoundedCornerShape(12.dp))
                        .clickable { activeRoom = room.id }
                        .padding(start = 7.dp, end = 12.dp, top = 6.dp, bottom = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Image(
                        painter = painterResource(id = SpriteResources.rankBadge(room.badgeTier)),
                        contentDescription = null,
                        modifier = Modifier.size(22.dp)
                    )
                    if (rLocked) {
                        Icon(Icons.Default.Lock, contentDescription = null, tint = EliteColors.TextMuted, modifier = Modifier.size(12.dp))
                    }
                    Text(room.label, fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = if (active) Color.White else EliteColors.TextSecondary)
                }
            }
        }

        // Lounge Message Stream
        LazyColumn(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            contentPadding = PaddingValues(vertical = 4.dp)
        ) {
            items(visibleMessages, key = { it.id }) { msg ->
                val isChallenge = msg.text.startsWith("⚔️ OPEN 1v1 CHALLENGE")
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(if (msg.isOwn) Color(0xFF1D1216) else Color(0xFF121116))
                        .border(
                            1.dp,
                            if (msg.isOwn) EliteColors.RoseBorderActive.copy(alpha = 0.45f) else Color(0xFF211F28),
                            RoundedCornerShape(16.dp)
                        )
                        .padding(10.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.Top
                ) {
                    if (msg.isOwn) {
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(CircleShape)
                                .background(Color(state.avatarConfig.bgHex))
                                .border(1.dp, EliteColors.RoseAccent.copy(alpha = 0.6f), CircleShape),
                            contentAlignment = Alignment.BottomCenter
                        ) {
                            AvatarRenderer(config = state.avatarConfig, modifier = Modifier.size(36.dp))
                        }
                    } else {
                        val portrait = when (msg.sender.hashCode().and(3)) {
                            0 -> R.drawable.chibi_calm
                            1 -> R.drawable.chibi_thinking
                            2 -> R.drawable.chibi_happy
                            else -> R.drawable.chibi_coach
                        }
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(CircleShape)
                                .background(Color(0xFF1C161B))
                                .border(1.dp, Color(0xFF2F2A35), CircleShape),
                            contentAlignment = Alignment.BottomCenter
                        ) {
                            Image(painterResource(id = portrait), contentDescription = null, modifier = Modifier.size(32.dp))
                        }
                    }

                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                                Text(
                                    text = if (msg.isOwn) state.username else msg.sender,
                                    fontFamily = DisplayFont,
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 13.sp,
                                    color = if (msg.isOwn) EliteColors.RoseAccent else Color.White
                                )
                                Image(
                                    painter = painterResource(id = SpriteResources.rankBadge(msg.senderClass)),
                                    contentDescription = msg.senderClass,
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text(msg.time, fontFamily = MonoFont, fontSize = 10.sp, color = EliteColors.TextMuted)
                                if (!msg.isOwn) {
                                    Icon(
                                        imageVector = Icons.Default.Block,
                                        contentDescription = "Block user",
                                        tint = EliteColors.TextMuted,
                                        modifier = Modifier.size(14.dp).clickable { onBlockUser(msg.sender) }
                                    )
                                }
                            }
                        }

                        if (isChallenge) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Color(0xFF28131A))
                                    .border(1.dp, EliteColors.RoseBorderActive.copy(alpha = 0.65f), RoundedCornerShape(14.dp))
                                    .padding(10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Column(Modifier.weight(1f)) {
                                    Text("Open 1v1 Rated Duel · 5+0", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp, color = EliteColors.RoseAccent)
                                    Text("Tap Play to enter live board", fontSize = 11.sp, color = Color(0xFFD8CFD3))
                                }
                                BeveledButton(onClick = { onAcceptChallenge(EliteCatalog.bots[3]) }, tone = ButtonTone.ROSE) {
                                    Text("Play", fontWeight = FontWeight.ExtraBold, fontSize = 11.sp, color = Color.White)
                                }
                            }
                        } else {
                            Text(msg.text, fontSize = 13.sp, color = EliteColors.TextPrimary, lineHeight = 18.sp)
                        }
                    }
                }
            }
        }

        // Quick Emoji Strip
        if (showEmojis && !locked) {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                items(listOf("♟️", "🔥", "👑", "⚔️", "GG!", "Nice move!", "👏")) { em ->
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color(0xFF18151C))
                            .border(1.dp, EliteColors.BorderSubtle, RoundedCornerShape(10.dp))
                            .clickable { draft = if (draft.isBlank()) em else "$draft $em" }
                            .padding(horizontal = 10.dp, vertical = 6.dp)
                    ) {
                        Text(em, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    }
                }
            }
        }

        // Bottom Composer Bar
        if (locked) {
            CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 14.dp) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(14.dp),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Default.Lock, contentDescription = null, tint = EliteColors.RoseAccent, modifier = Modifier.size(16.dp))
                    Text("  Promote to $activeRoom in Sunday Cup to chat here.", fontSize = 12.sp, color = EliteColors.TextSecondary)
                }
            }
        } else {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(44.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(EliteColors.BgSurface)
                        .border(1.dp, EliteColors.BorderSubtle, RoundedCornerShape(12.dp))
                        .clickable { showEmojis = !showEmojis },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.SentimentSatisfiedAlt, contentDescription = "Reactions", tint = if (showEmojis) EliteColors.RoseAccent else EliteColors.TextSecondary, modifier = Modifier.size(20.dp))
                }
                Box(
                    modifier = Modifier
                        .size(44.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xFF221318))
                        .border(1.dp, EliteColors.RoseBorderActive.copy(alpha = 0.5f), RoundedCornerShape(12.dp))
                        .clickable { postChallenge() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.SportsEsports, contentDescription = "Post 1v1 Challenge", tint = EliteColors.RoseAccent, modifier = Modifier.size(20.dp))
                }
                OutlinedTextField(
                    value = draft,
                    onValueChange = { draft = it },
                    placeholder = { Text("Message ${roomMeta.title}...", color = EliteColors.TextMuted, fontSize = 12.sp) },
                    singleLine = true,
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(14.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = EliteColors.BgSurface,
                        unfocusedContainerColor = EliteColors.BgSurface,
                        focusedBorderColor = EliteColors.RoseBorderActive,
                        unfocusedBorderColor = EliteColors.BorderSubtle,
                        focusedTextColor = Color.White,
                        unfocusedTextColor = Color.White
                    )
                )
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(EliteColors.RosePrimary)
                        .clickable {
                            if (draft.isNotBlank()) {
                                onSendMessage(activeRoom, draft)
                                draft = ""
                                showEmojis = false
                            }
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.Send, contentDescription = "Send", tint = Color.White, modifier = Modifier.size(19.dp))
                }
            }
        }
    }

    // Channel Details Dialog (Matching reference image in EliteChess Rose-Pink Dark theme)
    if (showDetails) {
        Dialog(onDismissRequest = { showDetails = false }, properties = DialogProperties(usePlatformDefaultWidth = false)) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color(0xFF0E0D12))
                    .statusBarsPadding()
                    .navigationBarsPadding()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 18.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text("Channel Details", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = Color.White)
                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(EliteColors.BgSurface)
                            .border(1.dp, EliteColors.BorderSubtle, RoundedCornerShape(10.dp))
                            .clickable { showDetails = false },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = Color.White, modifier = Modifier.size(18.dp))
                    }
                }

                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    item {
                        CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 22.dp) {
                            Column(
                                modifier = Modifier.fillMaxWidth().padding(20.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Image(
                                    painter = painterResource(id = SpriteResources.rankBadge(roomMeta.badgeTier)),
                                    contentDescription = roomMeta.title,
                                    modifier = Modifier.size(92.dp)
                                )
                                Text(roomMeta.title, fontFamily = DisplayFont, fontWeight = FontWeight.Black, fontSize = 21.sp, color = Color.White)
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(50))
                                        .background(Color(0xFF2A151B))
                                        .border(1.dp, EliteColors.RoseBorderActive, RoundedCornerShape(50))
                                        .padding(horizontal = 12.dp, vertical = 4.dp)
                                ) {
                                    Text(roomMeta.badgeTier.uppercase(), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = EliteColors.RoseAccent)
                                }
                                Text(roomMeta.desc, fontSize = 12.sp, color = EliteColors.TextSecondary, textAlign = TextAlign.Center)
                                Text("● ${roomMeta.online} Online active in lounge", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF4ADE80))
                            }
                        }
                    }

                    item {
                        CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 22.dp) {
                            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                Text("LOUNGE MATCHMAKING", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = EliteColors.TextSecondary)
                                Text("Broadcast an open rated 1v1 challenge directly into this channel.", fontSize = 12.sp, color = Color(0xFFC6BFC5))
                                BeveledButton(onClick = { postChallenge() }, tone = ButtonTone.ROSE, modifier = Modifier.fillMaxWidth()) {
                                    Icon(Icons.Default.SportsEsports, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                                    Text("  Post Public Challenge", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = Color.White)
                                }
                            }
                        }
                    }

                    item {
                        CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 22.dp) {
                            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("TIER ACCESS", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = EliteColors.TextSecondary)
                                val accessRows = listOf(
                                    "Elite" to "All lounges",
                                    "Class A" to "Class A – D",
                                    "Class B" to "Class B – D",
                                    "Class C" to "Class C & D",
                                    "Class D" to "Open lounge"
                                )
                                accessRows.forEach { (tier, accessText) ->
                                    val current = tier == roomMeta.badgeTier
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(14.dp))
                                            .background(if (current) Color(0xFF28141B) else Color(0xFF100F14))
                                            .border(1.dp, if (current) EliteColors.RoseBorderActive else Color(0xFF25212C), RoundedCornerShape(14.dp))
                                            .clickable {
                                                activeRoom = tier
                                                showDetails = false
                                            }
                                            .padding(horizontal = 12.dp, vertical = 8.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                            Image(painterResource(id = SpriteResources.rankBadge(tier)), contentDescription = tier, modifier = Modifier.size(30.dp))
                                            Text(tier.uppercase(), fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = if (current) EliteColors.RoseAccent else Color.White)
                                        }
                                        Text(accessText, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = if (current) Color.White else EliteColors.TextSecondary)
                                    }
                                }
                            }
                        }
                    }

                    item {
                        CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 22.dp) {
                            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                Text("1V1 INSTANT DUEL", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = EliteColors.TextSecondary)
                                Text("Share an instant challenge link with anyone—zero registration needed.", fontSize = 12.sp, color = Color(0xFFC6BFC5))
                                BeveledButton(
                                    onClick = {
                                        clipboard.setText(AnnotatedString("https://elitechess.xyz/duel/${state.username}"))
                                        onNotify("Instant 1v1 challenge link copied!")
                                    },
                                    tone = ButtonTone.DARK,
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Icon(Icons.Default.Link, contentDescription = null, tint = EliteColors.RoseAccent, modifier = Modifier.size(16.dp))
                                    Text("  Copy Challenge Link", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = Color.White)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

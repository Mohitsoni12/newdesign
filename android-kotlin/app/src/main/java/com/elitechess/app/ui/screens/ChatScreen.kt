package com.elitechess.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Block
import androidx.compose.material.icons.filled.Send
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.elitechess.app.data.AppState
import com.elitechess.app.ui.components.CardSurface
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors
import com.elitechess.app.ui.theme.MonoFont

@Composable
fun ChatScreen(
    state: AppState,
    onSendMessage: (String, String) -> Unit,
    onBlockUser: (String) -> Unit
) {
    val rooms = listOf("global" to "Global", state.playerClass to state.playerClass, "Openings" to "Openings")
    var activeRoom by remember { mutableStateOf("global") }
    var draft by remember { mutableStateOf("") }

    val visibleMessages = state.chatMessages.filter {
        it.room == activeRoom && it.sender !in state.blockedUsers
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Club Chat", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 24.sp, color = Color.White)

        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(rooms) { (id, label) ->
                val active = activeRoom == id
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (active) EliteColors.RosePrimary else EliteColors.BgSurface)
                        .border(1.dp, if (active) EliteColors.RoseBorderActive else EliteColors.BorderSubtle, RoundedCornerShape(12.dp))
                        .clickable { activeRoom = id }
                        .padding(horizontal = 14.dp, vertical = 8.dp)
                ) {
                    Text(label, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                }
            }
        }

        LazyColumn(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            contentPadding = PaddingValues(vertical = 4.dp)
        ) {
            items(visibleMessages, key = { it.id }) { msg ->
                CardSurface(
                    modifier = Modifier.fillMaxWidth(),
                    cornerRadius = 16.dp,
                    bgColor = if (msg.isOwn) EliteColors.RoseSelectedCard else EliteColors.BgSurface,
                    borderColor = if (msg.isOwn) EliteColors.RoseBorderActive else EliteColors.BorderSubtle
                ) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text(msg.sender, fontWeight = FontWeight.ExtraBold, fontSize = 12.sp, color = if (msg.isOwn) EliteColors.RoseAccent else Color.White)
                                Text(msg.senderClass, fontSize = 10.sp, color = EliteColors.TextMuted)
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text(msg.time, fontFamily = MonoFont, fontSize = 10.sp, color = EliteColors.TextMuted)
                                if (!msg.isOwn) {
                                    Icon(
                                        imageVector = Icons.Default.Block,
                                        contentDescription = "Block user",
                                        tint = EliteColors.TextMuted,
                                        modifier = Modifier
                                            .size(14.dp)
                                            .clickable { onBlockUser(msg.sender) }
                                    )
                                }
                            }
                        }
                        Text(msg.text, fontSize = 13.sp, color = EliteColors.TextPrimary, lineHeight = 18.sp)
                    }
                }
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = draft,
                onValueChange = { draft = it },
                placeholder = { Text("Message room...", color = EliteColors.TextMuted, fontSize = 13.sp) },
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
                    .size(50.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(EliteColors.RosePrimary)
                    .clickable {
                        if (draft.isNotBlank()) {
                            onSendMessage(activeRoom, draft)
                            draft = ""
                        }
                    },
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Default.Send, contentDescription = "Send", tint = Color.White, modifier = Modifier.size(20.dp))
            }
        }
    }
}

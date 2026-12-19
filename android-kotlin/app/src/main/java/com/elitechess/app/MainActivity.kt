package com.elitechess.app

import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.elitechess.app.ui.EliteChessApp
import com.elitechess.app.ui.theme.EliteChessTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.parseColor("#0B0B0E")),
            navigationBarStyle = SystemBarStyle.dark(Color.parseColor("#0F0F13"))
        )
        setContent {
            EliteChessTheme {
                EliteChessApp()
            }
        }
    }
}

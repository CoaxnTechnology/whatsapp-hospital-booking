package com.coaxn.hospitallogin.ui.nav

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.coaxn.hospitallogin.data.Session
import com.coaxn.hospitallogin.ui.common.PlaceholderScreen
import com.coaxn.hospitallogin.ui.dashboard.DashboardScreen

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppNavHost(session: Session, onSignOut: () -> Unit) {
    val navController = rememberNavController()
    val destinations = destinationsForRole(session.role)
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = backStackEntry?.destination

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(session.hospitalName ?: "Coaxn Hospital") },
                actions = {
                    IconButton(onClick = onSignOut) {
                        Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = "Sign out")
                    }
                },
            )
        },
        bottomBar = {
            NavigationBar {
                destinations.forEach { destination ->
                    val selected = currentRoute?.hierarchy?.any { it.route == destination.route } == true
                    NavigationBarItem(
                        selected = selected,
                        onClick = {
                            navController.navigate(destination.route) {
                                popUpTo(navController.graph.findStartDestination().id) { saveState = true }
                                launchSingleTop = true
                                restoreState = true
                            }
                        },
                        icon = { Icon(destination.icon, contentDescription = destination.label) },
                        label = { Text(destination.label) },
                    )
                }
            }
        },
    ) { padding ->
        NavHost(
            navController = navController,
            startDestination = startRouteForRole(session.role),
            modifier = Modifier.padding(padding),
        ) {
            composable(Routes.DASHBOARD) { DashboardScreen() }
            composable(Routes.APPOINTMENTS) { PlaceholderScreen("Appointments") }
            composable(Routes.PATIENTS) { PlaceholderScreen("Patients") }
            composable(Routes.DOCTORS) { PlaceholderScreen("Doctors") }
            composable(Routes.USERS) { PlaceholderScreen("Staff Users") }
            composable(Routes.SETTINGS) { PlaceholderScreen("Hospital Settings") }
            composable(Routes.SUPER_OVERVIEW) { PlaceholderScreen("Super Admin Overview") }
            composable(Routes.SUPER_HOSPITALS) { PlaceholderScreen("Hospitals") }
            composable(Routes.SUPER_WHATSAPP) { PlaceholderScreen("WhatsApp Monitoring") }
        }
    }
}

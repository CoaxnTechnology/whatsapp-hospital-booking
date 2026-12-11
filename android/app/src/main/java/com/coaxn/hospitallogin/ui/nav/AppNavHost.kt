package com.coaxn.hospitallogin.ui.nav

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.LocalHospital
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import coil.compose.AsyncImage
import com.coaxn.hospitallogin.data.Session
import com.coaxn.hospitallogin.network.absoluteUrl
import com.coaxn.hospitallogin.ui.appointments.AppointmentsListScreen
import com.coaxn.hospitallogin.ui.appointments.NewAppointmentScreen
import com.coaxn.hospitallogin.ui.dashboard.DashboardScreen
import com.coaxn.hospitallogin.ui.doctors.DoctorDetailScreen
import com.coaxn.hospitallogin.ui.doctors.DoctorsListScreen
import com.coaxn.hospitallogin.ui.doctors.NewDoctorScreen
import com.coaxn.hospitallogin.ui.patients.PatientDetailScreen
import com.coaxn.hospitallogin.ui.patients.PatientsListScreen
import com.coaxn.hospitallogin.ui.settings.CustomMenuScreen
import com.coaxn.hospitallogin.ui.settings.MessageTemplatesScreen
import com.coaxn.hospitallogin.ui.settings.SettingsScreen
import com.coaxn.hospitallogin.ui.settings.WhatsappConnectionScreen
import com.coaxn.hospitallogin.ui.superadmin.HospitalDetailScreen
import com.coaxn.hospitallogin.ui.superadmin.HospitalsListScreen
import com.coaxn.hospitallogin.ui.superadmin.NewHospitalScreen
import com.coaxn.hospitallogin.ui.superadmin.OverviewScreen
import com.coaxn.hospitallogin.ui.superadmin.WhatsappMonitoringScreen
import com.coaxn.hospitallogin.ui.users.NewUserScreen
import com.coaxn.hospitallogin.ui.users.UserDetailScreen
import com.coaxn.hospitallogin.ui.users.UsersListScreen

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppNavHost(session: Session, onSignOut: () -> Unit) {
    val navController = rememberNavController()
    val destinations = destinationsForRole(session.role)
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = backStackEntry?.destination
    val isAdmin = session.role == "HOSPITAL_ADMIN"
    val isStaff = session.role == "HOSPITAL_ADMIN" || session.role == "RECEPTIONIST"
    val brandingViewModel: HospitalBrandingViewModel = viewModel()
    val logoUrl by brandingViewModel.logoUrl.collectAsState()

    LaunchedEffect(Unit) { if (isStaff) brandingViewModel.load() }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(session.hospitalName ?: "Coaxn Hospital") },
                navigationIcon = {
                    val logo = absoluteUrl(logoUrl)
                    Box(
                        modifier = Modifier.padding(start = 12.dp).size(48.dp).clip(CircleShape)
                            .background(if (logo != null) androidx.compose.ui.graphics.Color.White else MaterialTheme.colorScheme.primary),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (logo != null) {
                            AsyncImage(
                                model = logo,
                                contentDescription = "Hospital logo",
                                modifier = Modifier.size(42.dp).clip(CircleShape),
                                contentScale = ContentScale.Fit,
                            )
                        } else {
                            Icon(
                                Icons.Filled.LocalHospital,
                                contentDescription = "Hospital logo",
                                tint = MaterialTheme.colorScheme.onPrimary,
                                modifier = Modifier.size(26.dp),
                            )
                        }
                    }
                },
                actions = {
                    IconButton(onClick = onSignOut) {
                        Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = "Sign out")
                    }
                },
            )
        },
        bottomBar = {
            NavigationBar(
                containerColor = MaterialTheme.colorScheme.surface,
                tonalElevation = 3.dp,
            ) {
                destinations.forEach { destination ->
                    val selected = currentRoute?.hierarchy?.any { it.route == destination.route } == true
                    NavigationBarItem(
                        selected = selected,
                        onClick = {
                            navController.navigate(destination.route) {
                                popUpTo(navController.graph.findStartDestination().id) { saveState = false }
                                launchSingleTop = true
                                restoreState = false
                            }
                        },
                        icon = { Icon(destination.icon, contentDescription = destination.label) },
                        label = {
                            Text(
                                destination.label,
                                maxLines = 1,
                                overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                                style = MaterialTheme.typography.labelSmall,
                            )
                        },
                        alwaysShowLabel = false,
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = MaterialTheme.colorScheme.primary,
                            selectedTextColor = MaterialTheme.colorScheme.primary,
                            indicatorColor = MaterialTheme.colorScheme.primaryContainer,
                            unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                            unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        ),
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

            composable(Routes.APPOINTMENTS) {
                AppointmentsListScreen(onAddAppointment = { navController.navigate(Routes.NEW_APPOINTMENT) })
            }
            composable(Routes.NEW_APPOINTMENT) {
                NewAppointmentScreen(onBooked = { navController.popBackStack() })
            }

            composable(Routes.PATIENTS) {
                PatientsListScreen(onOpenPatient = { id -> navController.navigate(Routes.patientDetail(id)) })
            }
            composable(
                Routes.PATIENT_DETAIL,
                arguments = listOf(navArgument("patientId") { type = NavType.StringType }),
            ) { backStackEntry ->
                val patientId = backStackEntry.arguments?.getString("patientId") ?: return@composable
                PatientDetailScreen(patientId = patientId)
            }

            composable(Routes.DOCTORS) {
                DoctorsListScreen(
                    isAdmin = isAdmin,
                    onOpenDoctor = { id -> navController.navigate(Routes.doctorDetail(id)) },
                    onAddDoctor = { navController.navigate(Routes.NEW_DOCTOR) },
                )
            }
            composable(Routes.NEW_DOCTOR) {
                NewDoctorScreen(onCreated = { navController.popBackStack() })
            }
            composable(
                Routes.DOCTOR_DETAIL,
                arguments = listOf(navArgument("doctorId") { type = NavType.StringType }),
            ) { backStackEntry ->
                val doctorId = backStackEntry.arguments?.getString("doctorId") ?: return@composable
                DoctorDetailScreen(doctorId = doctorId, isAdmin = isAdmin)
            }

            composable(Routes.USERS) {
                UsersListScreen(
                    onOpenUser = { id -> navController.navigate(Routes.userDetail(id)) },
                    onAddUser = { navController.navigate(Routes.NEW_USER) },
                )
            }
            composable(Routes.NEW_USER) {
                NewUserScreen(onCreated = { navController.popBackStack() })
            }
            composable(
                Routes.USER_DETAIL,
                arguments = listOf(navArgument("userId") { type = NavType.StringType }),
            ) { backStackEntry ->
                val userId = backStackEntry.arguments?.getString("userId") ?: return@composable
                UserDetailScreen(userId = userId)
            }

            composable(Routes.SETTINGS) {
                SettingsScreen(
                    onOpenWhatsapp = { navController.navigate(Routes.SETTINGS_WHATSAPP) },
                    onOpenTemplates = { navController.navigate(Routes.SETTINGS_TEMPLATES) },
                    onOpenCustomMenu = { navController.navigate(Routes.SETTINGS_CUSTOM_MENU) },
                )
            }
            composable(Routes.SETTINGS_WHATSAPP) { WhatsappConnectionScreen() }
            composable(Routes.SETTINGS_TEMPLATES) { MessageTemplatesScreen() }
            composable(Routes.SETTINGS_CUSTOM_MENU) { CustomMenuScreen() }

            composable(Routes.SUPER_OVERVIEW) { OverviewScreen() }
            composable(Routes.SUPER_HOSPITALS) {
                HospitalsListScreen(
                    onOpenHospital = { id -> navController.navigate(Routes.superHospitalDetail(id)) },
                    onAddHospital = { navController.navigate(Routes.NEW_HOSPITAL) },
                )
            }
            composable(Routes.NEW_HOSPITAL) {
                NewHospitalScreen(onCreated = { navController.popBackStack() })
            }
            composable(
                Routes.SUPER_HOSPITAL_DETAIL,
                arguments = listOf(navArgument("hospitalId") { type = NavType.StringType }),
            ) { backStackEntry ->
                val hospitalId = backStackEntry.arguments?.getString("hospitalId") ?: return@composable
                HospitalDetailScreen(hospitalId = hospitalId)
            }
            composable(Routes.SUPER_WHATSAPP) { WhatsappMonitoringScreen() }
        }
    }
}

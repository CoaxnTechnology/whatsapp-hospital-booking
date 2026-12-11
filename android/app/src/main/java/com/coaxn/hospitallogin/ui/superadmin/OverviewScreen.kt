package com.coaxn.hospitallogin.ui.superadmin

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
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
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.grid.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Apartment
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.MedicalServices
import androidx.compose.material.icons.filled.NewReleases
import androidx.compose.material.icons.filled.PauseCircle
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.SuperAdminOverviewResponse
import com.coaxn.hospitallogin.network.TopHospitalDto
import com.coaxn.hospitallogin.ui.common.EmptyState
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.RefreshOnResume
import com.coaxn.hospitallogin.ui.common.UiState

private data class Stat(val label: String, val value: Int, val icon: ImageVector, val tint: Color, val tintBg: Color)

@Composable
fun OverviewScreen(viewModel: OverviewViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()
    RefreshOnResume(viewModel::reloadOnResume)

    when (val s = state) {
        is UiState.Loading -> FullScreenLoading()
        is UiState.Error -> FullScreenError(s.message, onRetry = viewModel::load)
        is UiState.Success -> OverviewContent(s.data)
    }
}

@Composable
private fun OverviewContent(data: SuperAdminOverviewResponse) {
    val stats = listOf(
        Stat("Total hospitals", data.metrics.totalHospitals, Icons.Filled.Apartment, Color(0xFF2563EB), Color(0xFFDBEAFE)),
        Stat("Active", data.metrics.activeHospitals, Icons.Filled.CheckCircle, Color(0xFF059669), Color(0xFFD1FAE5)),
        Stat("Suspended", data.metrics.suspendedHospitals, Icons.Filled.PauseCircle, Color(0xFFDC2626), Color(0xFFFEE2E2)),
        Stat("New this month", data.metrics.hospitalsThisMonth, Icons.Filled.NewReleases, Color(0xFFD97706), Color(0xFFFEF3C7)),
        Stat("Total doctors", data.metrics.totalDoctors, Icons.Filled.MedicalServices, Color(0xFF7C3AED), Color(0xFFEDE9FE)),
        Stat("Total patients", data.metrics.totalPatients, Icons.Filled.Groups, Color(0xFFDB2777), Color(0xFFFCE7F3)),
        Stat("Total appointments", data.metrics.totalAppointments, Icons.Filled.CalendarMonth, Color(0xFF0891B2), Color(0xFFCFFAFE)),
    )

    LazyVerticalGrid(
        columns = GridCells.Fixed(2),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        modifier = Modifier.fillMaxSize(),
    ) {
        item(span = { GridItemSpan(2) }) {
            Column {
                Text("Platform Overview", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Metrics across every hospital on Coaxn.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        items(stats) { stat -> StatCard(stat) }

        item(span = { GridItemSpan(2) }) {
            Card(
                modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                shape = RoundedCornerShape(20.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
            ) {
                Column(Modifier.padding(16.dp)) {
                    Text("Appointments — last 14 days", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    TrendChart(data.trend.map { it.count }, modifier = Modifier.fillMaxWidth().height(80.dp).padding(top = 12.dp))
                }
            }
        }

        item(span = { GridItemSpan(2) }) {
            Text("Top Hospitals", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 8.dp))
        }

        if (data.topHospitals.isEmpty()) {
            item(span = { GridItemSpan(2) }) { EmptyState("No data yet.") }
        } else {
            itemsIndexed(data.topHospitals) { index, hospital -> TopHospitalRow(index + 1, hospital) }
        }
    }
}

@Composable
private fun StatCard(stat: Stat) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = stat.tintBg),
        elevation = CardDefaults.cardElevation(defaultElevation = 0.dp),
    ) {
        Column(Modifier.padding(16.dp)) {
            Icon(stat.icon, contentDescription = null, tint = stat.tint, modifier = Modifier.size(22.dp))
            Text(
                stat.value.toString(),
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold,
                color = stat.tint,
                modifier = Modifier.padding(top = 8.dp),
            )
            Text(stat.label, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun TopHospitalRow(rank: Int, hospital: TopHospitalDto) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Row(
            Modifier.padding(14.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier.size(32.dp).clip(CircleShape).background(MaterialTheme.colorScheme.primaryContainer),
                contentAlignment = Alignment.Center,
            ) {
                Text("#$rank", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onPrimaryContainer)
            }
            Column(Modifier.weight(1f)) {
                Text(hospital.name, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                Text(
                    "${hospital.appointmentCount} appointments",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

@Composable
private fun TrendChart(values: List<Int>, modifier: Modifier = Modifier) {
    val color = MaterialTheme.colorScheme.primary
    Canvas(modifier = modifier) {
        if (values.isEmpty()) return@Canvas
        val maxValue = (values.maxOrNull() ?: 0).coerceAtLeast(1)
        val stepX = size.width / (values.size - 1).coerceAtLeast(1)
        val points = values.mapIndexed { index, value ->
            Offset(index * stepX, size.height - (value.toFloat() / maxValue) * size.height)
        }
        for (i in 0 until points.size - 1) {
            drawLine(color = color, start = points[i], end = points[i + 1], strokeWidth = 4f)
        }
        points.forEach { drawCircle(color = color, radius = 5f, center = it) }
    }
}

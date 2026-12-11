package com.coaxn.hospitallogin.ui.doctors

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.ui.common.Validators
import com.coaxn.hospitallogin.ui.settings.SectionCard

@Composable
fun NewDoctorScreen(onCreated: () -> Unit, viewModel: NewDoctorViewModel = viewModel()) {
    val error by viewModel.error.collectAsState()
    val created by viewModel.created.collectAsState()

    LaunchedEffect(created) { if (created) onCreated() }

    var name by remember { mutableStateOf("") }
    var specialization by remember { mutableStateOf("") }
    var qualification by remember { mutableStateOf("") }
    var duration by remember { mutableStateOf("15") }
    var fee by remember { mutableStateOf("") }
    var nameError by remember { mutableStateOf<String?>(null) }
    var specializationError by remember { mutableStateOf<String?>(null) }
    var durationError by remember { mutableStateOf<String?>(null) }
    var feeError by remember { mutableStateOf<String?>(null) }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            Column {
                Text("Add Doctor", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Add a new doctor to your hospital's roster.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        item {
            SectionCard("Doctor details") {
                error?.let { Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall) }
                OutlinedTextField(
                    name,
                    { name = it; nameError = null },
                    label = { Text("Name") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = nameError != null,
                    supportingText = { nameError?.let { Text(it) } },
                )
                OutlinedTextField(
                    specialization,
                    { specialization = it; specializationError = null },
                    label = { Text("Specialization") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = specializationError != null,
                    supportingText = { specializationError?.let { Text(it) } },
                )
                OutlinedTextField(qualification, { qualification = it }, label = { Text("Qualification") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(
                    duration,
                    { duration = it.filter(Char::isDigit); durationError = null },
                    label = { Text("Consultation duration (min)") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = durationError != null,
                    supportingText = { durationError?.let { Text(it) } },
                )
                OutlinedTextField(
                    fee,
                    { fee = it; feeError = null },
                    label = { Text("Fee") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = feeError != null,
                    supportingText = { feeError?.let { Text(it) } },
                )
                Button(
                    onClick = {
                        nameError = Validators.required(name, "Name")
                        specializationError = Validators.required(specialization, "Specialization")
                        durationError = Validators.intRange(duration, 5, 180, "Consultation duration")
                        feeError = Validators.positiveDecimal(fee, "Fee")
                        if (nameError == null && specializationError == null && durationError == null && feeError == null) {
                            viewModel.create(name, specialization, qualification.ifBlank { null }, duration.toIntOrNull() ?: 15, fee.toDoubleOrNull())
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) { Text("Create") }
            }
        }
    }
}

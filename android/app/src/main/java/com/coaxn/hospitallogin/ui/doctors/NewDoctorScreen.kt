package com.coaxn.hospitallogin.ui.doctors

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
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
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel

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

    Column(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text("Add Doctor", style = MaterialTheme.typography.titleLarge)
        OutlinedTextField(name, { name = it }, label = { Text("Name") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(specialization, { specialization = it }, label = { Text("Specialization") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(qualification, { qualification = it }, label = { Text("Qualification") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(duration, { duration = it.filter(Char::isDigit) }, label = { Text("Consultation duration (min)") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(fee, { fee = it }, label = { Text("Fee") }, modifier = Modifier.fillMaxWidth(), singleLine = true)

        if (error != null) {
            Text(error ?: "", color = MaterialTheme.colorScheme.error)
        }

        Button(
            onClick = {
                viewModel.create(name, specialization, qualification.ifBlank { null }, duration.toIntOrNull() ?: 15, fee.toDoubleOrNull())
            },
            modifier = Modifier.fillMaxWidth(),
        ) { Text("Create") }
    }
}

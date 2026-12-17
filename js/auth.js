export async function signUpCustomer({ fullName, email, password, phone, address }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone: phone || "",
        address: address || "",
        role: "customer"
      }
    }
  });
  if (error) throw error;

  if (data.user) {
    await supabase.from("profiles").upsert({
      id: data.user.id,
      full_name: fullName,
      email,
      phone: phone || "",
      address: address || "",
      role: "customer",
      is_active: true
    });
  }
  return data;
}

export async function createStaffByManager({ fullName, email, password, role, phone, vehicleInfo }) {
  const cleanRole = ["kitchen", "delivery"].includes(role) ? role : "kitchen";
  const { data, error } = await staffAuthClient.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone: phone || "",
        vehicle_info: vehicleInfo || "",
        role: cleanRole
      }
    }
  });
  if (error) throw error;

  if (data.user) {
    await supabase.from("profiles").upsert({
      id: data.user.id,
      full_name: fullName,
      email,
      phone: phone || "",
      vehicle_info: vehicleInfo || "",
      role: cleanRole,
      is_active: true
    });
  }
  return data;
}

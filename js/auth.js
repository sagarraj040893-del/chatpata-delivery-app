import { supabase, ROLE_ROUTES } from "./config.js";

export async function signUpCustomer({ fullName, email, password, phone, address }) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;

  if (data.user) {
    const { error: pErr } = await supabase.from("profiles").upsert({
      id: data.user.id,
      full_name: fullName,
      email,
      phone: phone || "",
      address: address || "",
      role: "customer",
      is_active: true
    });
    if (pErr) throw pErr;
  }
  return data;
}

export async function signInUser(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;

  const profile = await getCurrentProfile(data.user.id);
  if (!profile) throw new Error("Profile nahi mili.");
  if (profile.is_active === false) {
    await supabase.auth.signOut();
    throw new Error("Aapka account manager dwara band kiya gaya hai.");
  }
  return profile;
}

export async function signOutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  window.location.href = "./index.html";
}

export async function getCurrentProfile(userId = null) {
  let uid = userId;
  if (!uid) {
    const { data } = await supabase.auth.getUser();
    uid = data?.user?.id;
  }
  if (!uid) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", uid)
    .single();

  if (error) throw error;
  return data;
}

export async function guardPage(allowedRoles = []) {
  const profile = await getCurrentProfile();
  if (!profile) {
    window.location.href = "./index.html";
    return null;
  }
  if (allowedRoles.length && !allowedRoles.includes(profile.role)) {
    window.location.href = ROLE_ROUTES[profile.role] || "./index.html";
    return null;
  }
  return profile;
}

export async function updateProfileSettings(userId, updates) {
  const { data, error } = await supabase
    .from("profiles")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function changePassword(newPassword) {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}

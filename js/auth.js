import { supabase, staffAuthClient, ROLE_ROUTES, ADMIN_DIRECT_PASSWORD } from "./config.js";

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
    const { error: pErr } = await supabase.from("profiles").upsert({
      id: data.user.id,
      full_name: fullName,
      email,
      phone: phone || "",
      vehicle_info: vehicleInfo || "",
      role: cleanRole,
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

export async function loginDirectManager(password) {
  const entered = String(password || "").trim();
  if (!entered || entered !== String(ADMIN_DIRECT_PASSWORD)) {
    throw new Error("Galat Manager Password.");
  }

  const { data: mgr } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "manager")
    .limit(1)
    .maybeSingle();

  const sessionProfile = mgr
    ? { ...mgr, role: "manager", is_active: true, directAuth: true }
    : {
        id: "direct-manager",
        full_name: "Manager",
        role: "manager",
        is_active: true,
        directAuth: true
      };

  sessionStorage.setItem("direct_manager_session", JSON.stringify(sessionProfile));
  return sessionProfile;
}

export async function signOutUser(redirectTo = "./index.html") {
  sessionStorage.removeItem("direct_manager_session");
  await supabase.auth.signOut().catch(() => {});
  window.location.href = redirectTo;
}

export async function getCurrentProfile(userId = null) {
  const directRaw = sessionStorage.getItem("direct_manager_session");
  if (directRaw && !userId) {
    try {
      return JSON.parse(directRaw);
    } catch (_) {}
  }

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

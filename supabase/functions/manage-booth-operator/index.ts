import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(status: number, message?: string) {
  return Response.json(message ? { message } : { ok: true }, { status, headers: cors });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { headers: cors });
  if (request.method !== "POST") return reply(405, "지원하지 않는 요청이에요.");
  const token = request.headers.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return reply(401, "관리자 로그인이 필요해요.");

  const input = await request.json().catch(() => null);
  if (!input || typeof input !== "object") return reply(400, "요청 형식을 확인해 주세요.");
  const { boothId, action, password, sessionId } = input;
  if (typeof boothId !== "string" || !/^[A-Za-z][A-Za-z0-9-]{0,39}$/.test(boothId) ||
      !["create", "link", "unlink", "password", "enable", "disable"].includes(action) ||
      typeof sessionId !== "string" || !sessionId) {
    return reply(400, "부스와 계정 작업을 확인해 주세요.");
  }
  if (["create", "password"].includes(action) &&
      (typeof password !== "string" || password.length < 12 || new TextEncoder().encode(password).length > 72)) {
    return reply(400, "비밀번호는 12자 이상, UTF-8 기준 72바이트 이내여야 해요.");
  }

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: caller, error: authError } = await db.auth.getUser(token);
  if (authError || !caller.user?.email) return reply(401, "관리자 로그인이 만료됐어요.");
  const { data: admin, error: adminError } = await db.from("users")
    .select("role, is_approved, active_session_id").eq("student_id", caller.user.email).maybeSingle();
  if (adminError) return reply(503, "관리자 권한을 조회하지 못했어요.");
  if (admin?.role !== "L3" || !admin.is_approved || admin.active_session_id !== sessionId) {
    return reply(403, "현재 로그인한 승인된 관리자만 이 작업을 할 수 있어요.");
  }

  const { data: booth, error: boothError } = await db.from("clubs")
    .select("name").eq("club_id", boothId).maybeSingle();
  if (boothError) return reply(503, "부스 정보를 조회하지 못했어요.");
  if (!booth) return reply(404, "등록된 부스를 찾지 못했어요.");

  const domain = (Deno.env.get("BOOTH_AUTH_DOMAIN") || "@festival.com").toLowerCase();
  const email = `${boothId.toLowerCase()}${domain}`;
  const { data: operator, error: operatorError } = await db.from("users")
    .select("id, role, club_id").eq("student_id", email).maybeSingle();
  if (operatorError) return reply(503, "운영진 계정 상태를 조회하지 못했어요.");

  if (action === "create") {
    if (operator) return reply(409, "해당 부스 ID의 계정이 이미 있어요.");
    const { data: issued, error } = await db.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name: `${booth.name} 운영진` },
      app_metadata: { stamp_tour_operator_club: boothId },
    });
    if (error?.code === "email_exists" || error?.code === "user_already_exists") {
      return reply(409, "해당 부스 ID의 로그인 계정이 이미 있어요.");
    }
    if (error?.code === "weak_password") return reply(400, "프로젝트의 비밀번호 조건을 충족해 주세요.");
    if (error || !issued.user) return reply(502, "운영진 계정을 발급하지 못했어요. 계정 또는 서버 설정을 확인해 주세요.");
    const { data: profile, error: profileError } = await db.from("users")
      .select("role, club_id, is_approved").eq("id", issued.user.id).maybeSingle();
    if (profileError || profile?.role !== "L2" || profile.club_id !== boothId || !profile.is_approved) {
      return reply(502, "로그인 계정은 발급됐지만 부스 권한을 확인하지 못했어요.");
    }
    return reply(201);
  }

  if (operator?.role !== "L2" || (action === "link" ? operator.club_id !== null : operator.club_id !== boothId)) {
    return reply(409, "이 부스에 연결할 수 있는 운영진 계정을 찾지 못했어요.");
  }

  const { data: identity, error: identityError } = await db.auth.admin.getUserById(operator.id);
  if (identityError || identity.user?.email?.toLowerCase() !== email) {
    return reply(409, "운영진 프로필과 로그인 계정이 일치하지 않아요.");
  }
  const changes: Record<string, string | boolean | null> = { active_session_id: crypto.randomUUID() };
  if (action === "link") Object.assign(changes, { club_id: boothId, is_approved: true });
  if (action === "unlink") changes.club_id = null;
  if (action === "enable" || action === "disable") changes.is_approved = action === "enable";

  if (action === "password") {
    const { error } = await db.auth.admin.updateUserById(operator.id, { password });
    if (error?.code === "weak_password") return reply(400, "프로젝트의 비밀번호 조건을 충족해 주세요.");
    if (error) return reply(502, "비밀번호를 변경하지 못했어요.");
  }

  const update = db.from("users").update(changes).eq("id", operator.id).eq("role", "L2");
  if (action === "unlink") update.eq("is_approved", false);
  const target = action === "link" ? update.is("club_id", null) : update.eq("club_id", boothId);
  const { data, error } = await target.select("id").maybeSingle();
  if (error || !data) {
    return reply(409, action === "password"
      ? "비밀번호는 변경했지만 기존 화면의 로그인 상태를 갱신하지 못했어요. 다시 시도해 주세요."
      : "계정 상태가 바뀌었거나 저장하지 못했어요. 창을 다시 열고 확인해 주세요.");
  }
  return reply(200);
});

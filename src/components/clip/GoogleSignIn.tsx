import { googleClientId } from "@/lib/clip/google";
import GoogleButton from "./GoogleButton";

/** The Google button, or a plain notice while GOOGLE_CLIENT_ID is not set. */
export default function GoogleSignIn() {
  const clientId = googleClientId();
  if (!clientId) return <p className="mt-6 text-sm text-warn">Login Google belum aktif. Coba lagi nanti.</p>;
  return <GoogleButton clientId={clientId} />;
}

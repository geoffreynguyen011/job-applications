import { logout } from "@/app/login/actions";

export default function LogoutButton() {
  return (
    <form action={logout}>
      <button type="submit" className="btn-secondary w-full">Log out</button>
    </form>
  );
}
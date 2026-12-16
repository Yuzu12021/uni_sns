import AuthGuard from "../../../components/AuthGuard";
import ProfileEditor from "../../../components/ProfileEditor";
export default function Page(){return <AuthGuard><main className="mx-auto max-w-4xl px-3 pb-3 pt-2 md:pb-24 text-foreground sm:px-6"><ProfileEditor/></main></AuthGuard>;}

import { starters } from "@/lib/chat/knowledge";
import { DISCLAIMER, MAX_QUESTION } from "@/lib/chat/settings";
import ChatWidget from "./ChatWidget";
import Mascot from "./Mascot";

export default function AskDispatcher() {
  return (
    <ChatWidget
      starters={starters.map((s) => s.question)}
      disclaimer={DISCLAIMER}
      maxLength={MAX_QUESTION}
      avatar={<Mascot pose="badge" size={44} decorative />}
    />
  );
}

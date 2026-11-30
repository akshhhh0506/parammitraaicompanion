import mascot from "@/assets/saathi-mascot.png";
import { Flower2 } from "lucide-react";
import { useCompanion } from "./companion-context";
export function Mascot({
  speaking = false,
  decoration = true,
}: {
  speaking?: boolean;
  decoration?: boolean;
}) {
  const { preferences } = useCompanion();
  return (
    <div className={`mascot-stage ${speaking ? "mascot-speaking" : ""}`}>
      <img
        src={mascot}
        alt="Your friendly leaf-eared Param Mitra companion"
        width={1024}
        height={1024}
        className={`avatar-${preferences.avatar.toLowerCase()}`}
      />
      {decoration && (
        <>
          <span className="mascot-caption">
            a little company,
            <br />a lot of care.
          </span>
          <Flower2 className="little-flower" size={25} />
        </>
      )}
    </div>
  );
}

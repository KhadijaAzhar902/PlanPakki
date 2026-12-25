import { animalOf } from "@/lib/avatar";

export function Friend({ name }: { name: string }) {
  return (
    <>
      <span aria-hidden="true">{animalOf(name)} </span>
      {name}
    </>
  );
}

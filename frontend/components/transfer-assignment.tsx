"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import TransferList from "./transfer-list";

export type TransferItem = {
  id: string | number;
  label: string;
};

type TransferAssignmentProps = {
  leftTitle: string;
  rightTitle: string;
  loadingText: string;

  loadData: () => Promise<{
    left: TransferItem[];
    right: TransferItem[];
  }>;

  onSave: (
    atribuidos: (string | number)[],
    desatribuidos: (string | number)[]
  ) => Promise<void>;
};

export default function TransferAssignment({
  leftTitle,
  rightTitle,
  loadingText,
  loadData,
  onSave,
}: TransferAssignmentProps) {
  const [left, setLeft] = useState<TransferItem[]>([]);
  const [right, setRight] = useState<TransferItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [atribuidos, setAtribuidos] = useState<
    (string | number)[]
  >([]);

  const [desatribuidos, setDesatribuidos] = useState<
    (string | number)[]
  >([]);

  useEffect(() => {
    async function initialize() {
      try {
        setIsLoading(true);

        const data = await loadData();

        setLeft(data.left);
        setRight(data.right);
      } catch (error) {
        console.error(error);

        toast.error(
          "Erro ao carregar informações"
        );
      } finally {
        setIsLoading(false);
      }
    }

    initialize();
  }, [loadData]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-2 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="text-sm font-medium">
          {loadingText}
        </p>
      </div>
    );
  }

  return (
    <TransferList
      initialLeft={left}
      initialRight={right}
      leftTitle={leftTitle}
      rightTitle={rightTitle}
      onMoveToRight={(items) => {
        const ids = items.map(
          (item) => item.id
        );

        setAtribuidos((prev) => [
          ...prev,
          ...ids,
        ]);

        setDesatribuidos((prev) =>
          prev.filter(
            (item) => !ids.includes(item)
          )
        );
      }}
      onMoveToLeft={(items) => {
        const ids = items.map(
          (item) => item.id
        );

        setDesatribuidos((prev) => [
          ...prev,
          ...ids,
        ]);

        setAtribuidos((prev) =>
          prev.filter(
            (item) => !ids.includes(item)
          )
        );
      }}
      onApply={async () => {
        try {
          if (
            atribuidos.length === 0 &&
            desatribuidos.length === 0
          ) {
            toast.warning(
              "Nenhuma alteração para salvar"
            );
            return;
          }

          await onSave(
            atribuidos,
            desatribuidos
          );

          setAtribuidos([]);
          setDesatribuidos([]);

          toast.success(
            "Alterações salvas com sucesso!"
          );
        } catch (error) {
          console.error(error);

          toast.error(
            "Erro ao salvar alterações"
          );
        }
      }}
    />
  );
}
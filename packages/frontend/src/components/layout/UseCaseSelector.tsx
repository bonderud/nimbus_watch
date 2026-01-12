import { useFilterStore } from '@/stores/filterStore';
import { getSchemasMetadata } from '@nimbus-watch/shared';

const schemas = getSchemasMetadata();

export function UseCaseSelector() {
  const { activeUseCase, setActiveUseCase } = useFilterStore();

  return (
    <div className="flex gap-2 py-3">
      {schemas.map((schema) => (
        <button
          key={schema.useCaseId}
          onClick={() => setActiveUseCase(schema.useCaseId)}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeUseCase === schema.useCaseId
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          <span>{schema.icon}</span>
          <span>{schema.useCaseName}</span>
        </button>
      ))}
    </div>
  );
}

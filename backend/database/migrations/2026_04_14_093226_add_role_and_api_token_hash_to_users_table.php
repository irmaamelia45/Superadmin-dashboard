<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('superadmin')->after('password');
            $table->string('api_token_hash', 64)->nullable()->unique()->after('remember_token');
            $table->timestamp('api_token_created_at')->nullable()->after('api_token_hash');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'api_token_hash', 'api_token_created_at']);
        });
    }
};
